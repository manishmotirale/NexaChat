import {
  convertToModelMessages,
  streamText,
  createIdGenerator,
  type UIMessage,
} from "ai";
import { buildSystemPrompt } from "@/lib/prompt";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { MessageRole } from "@/lib/generated/prisma/enums";
import {
  createOpenRouter,
  type OpenRouterChatSettings,
} from "@openrouter/ai-sdk-provider";
import { NextRequest } from "next/server";

export const maxDuration = 60;

const openRouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY!,
});

const generateMessageId = createIdGenerator({ prefix: "msg", size: 16 });

const VISION_FALLBACK_MODELS = [
  "nvidia/nemotron-3.5-super-vl:free",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "openrouter/free",
];

const TEXT_FALLBACK_MODELS = [
  "openrouter/free",
  "nvidia/nemotron-3.5-lightning:free",
  "nvidia/nemotron-3.5-super-vl:free",
];

type MessagePartLike = {
  type?: string;
  text?: string;
  mediaType?: string;
  filename?: string;
  url?: string;
};

/**
 * Convert message parts to JSON string for DB storage
 */
function partsToJSON(message: { parts?: unknown; content?: string }): string {
  if (Array.isArray(message.parts)) {
    return JSON.stringify(message.parts);
  }
  return JSON.stringify([{ type: "text", text: message.content ?? "" }]);
}

function extractParts(message: UIMessage): MessagePartLike[] {
  return Array.isArray(message.parts)
    ? (message.parts as MessagePartLike[])
    : [];
}

function hasFileAttachments(message: UIMessage): boolean {
  return extractParts(message).some(
    (p) => p.type === "file" && typeof p.url === "string",
  );
}

function hasPdfAttachments(messages: UIMessage[]): boolean {
  return messages.some((m) =>
    extractParts(m).some(
      (p) =>
        p.type === "file" &&
        (p.mediaType === "application/pdf" ||
          p.url?.startsWith("data:application/pdf")),
    ),
  );
}

/**
 * Replace older binary file parts with text placeholders when a text-only model
 * is selected on a later turn, so conversation history never causes a 400 error.
 */
function stripFilePartsForTextOnly(messages: UIMessage[]): UIMessage[] {
  return messages.map((msg) => {
    const parts = extractParts(msg);
    if (!parts.some((p) => p.type === "file")) return msg;

    const sanitizedParts = parts.map((part) => {
      if (part.type === "file") {
        return {
          type: "text" as const,
          text: `[Previously attached file: ${part.filename || "attachment"}]`,
        };
      }
      return part;
    });

    return {
      ...msg,
      parts: sanitizedParts as UIMessage["parts"],
    };
  });
}

function hasMeaningfulResponse(message: UIMessage | undefined): boolean {
  if (!message || !Array.isArray(message.parts)) return false;
  return (message.parts as MessagePartLike[]).some(
    (p) =>
      (p.type === "text" || p.type === "reasoning") &&
      typeof p.text === "string" &&
      p.text.trim().length > 0,
  );
}

function unwrapErrorMessage(error: unknown): string {
  if (!error) return "";
  if (typeof error === "object" && "lastError" in error && error.lastError) {
    return unwrapErrorMessage((error as { lastError: unknown }).lastError);
  }
  if (error instanceof Error) return error.message;
  return String(error);
}

function formatProviderError(error: unknown): string {
  const raw = unwrapErrorMessage(error);
  const lower = raw.toLowerCase();

  if (
    lower.includes("429") ||
    lower.includes("rate limit") ||
    lower.includes("rate-limited") ||
    lower.includes("too many requests")
  ) {
    return "This free model is temporarily rate-limited on OpenRouter. Switch to another free model or retry in a few seconds.";
  }
  if (
    (lower.includes("image") || lower.includes("media")) &&
    (lower.includes("not support") ||
      lower.includes("invalid") ||
      lower.includes("unable to process") ||
      lower.includes("could not be screened") ||
      lower.includes("404") ||
      lower.includes("422") ||
      lower.includes("400"))
  ) {
    return "Could not process the attached image with this model. Try another Vision model (such as Nemotron 3.5 Super VL or Free Models Router) or re-upload as PNG/JPEG.";
  }
  if (lower.includes("404") || lower.includes("no endpoints found")) {
    return "This free model is temporarily unavailable on OpenRouter. Please pick another free model.";
  }
  return (
    raw || "Failed to generate a response. Try switching models or retrying."
  );
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      chatId?: string;
      messages?: UIMessage[];
      model?: string;
      skipUserMessage?: boolean;
      persona?: string;
      supportsVision?: boolean;
    };

    const {
      chatId,
      messages,
      model,
      skipUserMessage,
      persona,
      supportsVision,
    } = body;

    if (!chatId || !model || !Array.isArray(messages)) {
      return Response.json(
        { error: "Missing required fields: chatId, model, or messages" },
        { status: 400 },
      );
    }

    const existingChat = await prisma.chat.findFirst({
      where: {
        id: chatId,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!existingChat) {
      return Response.json({ error: "Chat not found" }, { status: 404 });
    }

    const lastUserMessage = [...messages]
      .reverse()
      .find((m) => m.role === "user");
    const latestTurnHasMedia = lastUserMessage
      ? hasFileAttachments(lastUserMessage)
      : false;
    const anyMessageHasMedia = messages.some(hasFileAttachments);

    // Determine primary model and resilient OpenRouter fallback chain (max 3 models per OpenRouter spec)
    let primaryModel = model;
    let fallbackPool: string[];
    let messagesForModel = messages;

    if (latestTurnHasMedia) {
      // If user explicitly sent an image/PDF on a text-only model, route to a working vision model
      if (supportsVision === false) {
        primaryModel = VISION_FALLBACK_MODELS[0];
      }
      fallbackPool = VISION_FALLBACK_MODELS;
    } else {
      if (anyMessageHasMedia && supportsVision === false) {
        messagesForModel = stripFilePartsForTextOnly(messages);
      }
      fallbackPool = anyMessageHasMedia
        ? VISION_FALLBACK_MODELS
        : TEXT_FALLBACK_MODELS;
    }

    const routedModels = [
      primaryModel,
      ...fallbackPool.filter((id) => id !== primaryModel),
    ].slice(0, 3);

    const chatSettings: OpenRouterChatSettings = {
      models: routedModels,
    };

    if (hasPdfAttachments(messagesForModel)) {
      chatSettings.plugins = [
        {
          id: "file-parser",
          pdf: { engine: "pdf-text" },
        },
      ];
    }

    const result = streamText({
      model: openRouter.chat(primaryModel, chatSettings),
      system: buildSystemPrompt(persona),
      messages: await convertToModelMessages(messagesForModel),
    });

    // Keep stream draining even if client disconnects, without unhandled rejections
    void result.consumeStream({
      onError: (err) => {
        console.error("Consume stream error:", err);
      },
    });

    return result.toUIMessageStreamResponse({
      sendReasoning: true,
      originalMessages: messages,
      generateMessageId,
      onError: (error) => {
        console.error("Stream error:", error);
        return formatProviderError(error);
      },
      onFinish: async ({ responseMessage }) => {
        try {
          const messageToSave: Array<{
            id?: string;
            chatId: string;
            content: string;
            messageRole: MessageRole;
            messageType: "NORMAL";
            model: string;
          }> = [];

          if (!skipUserMessage && lastUserMessage) {
            messageToSave.push({
              id: lastUserMessage.id,
              chatId,
              content: partsToJSON(lastUserMessage),
              messageRole: MessageRole.USER,
              messageType: "NORMAL",
              model: primaryModel,
            });
          }

          if (hasMeaningfulResponse(responseMessage)) {
            messageToSave.push({
              id: responseMessage.id,
              chatId,
              content: partsToJSON(responseMessage),
              messageRole: MessageRole.ASSISTANT,
              messageType: "NORMAL",
              model: primaryModel,
            });
          }

          if (messageToSave.length > 0) {
            await prisma.message.createMany({
              data: messageToSave,
              skipDuplicates: true,
            });

            await prisma.chat.update({
              where: { id: chatId },
              data: { model: primaryModel, updatedAt: new Date() },
            });
          }
        } catch (error) {
          console.error("Error saving messages", error);
        }
      },
    });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    return Response.json(
      { error: formatProviderError(error) },
      { status: 500 },
    );
  }
}
