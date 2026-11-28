"use server";

import { prisma } from "@/lib/db";
import { currentUser } from "../auth/actions";
import { MessageRole, MessageType } from "@/lib/generated/prisma/enums";
import { revalidatePath } from "next/cache";
import type { FileUIPart } from "ai";

interface IcreateChatWithMessage {
  content: string;
  model: string;
  files?: FileUIPart[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export async function createChatWithMessage({
  content,
  model,
  files = [],
}: IcreateChatWithMessage) {
  try {
    const user = await currentUser();

    if (!user) {
      return { success: false as const, message: "User not found" };
    }

    const trimmedContent = content.trim();
    const trimmedModel = model.trim();
    const validFiles = Array.isArray(files)
      ? files.filter((f) => f && f.type === "file" && typeof f.url === "string")
      : [];

    if (!trimmedContent && validFiles.length === 0) {
      return { success: false as const, message: "Message cannot be empty" };
    }

    if (!trimmedModel) {
      return { success: false as const, message: "Please select a model" };
    }

    const rawTitle =
      trimmedContent.split("\n")[0] ||
      (validFiles[0]?.filename ? `Media: ${validFiles[0].filename}` : "New Chat");
    const title =
      rawTitle.length > 40 ? `${rawTitle.slice(0, 40)}...` : rawTitle;

    const messageParts: Array<FileUIPart | { type: "text"; text: string }> = [
      ...validFiles,
      ...(trimmedContent ? [{ type: "text" as const, text: trimmedContent }] : []),
    ];

    const chat = await prisma.chat.create({
      data: {
        title,
        model: trimmedModel,
        userId: user.id,
        messages: {
          create: {
            content: JSON.stringify(messageParts),
            model: trimmedModel,
            messageRole: MessageRole.USER,
            messageType: MessageType.NORMAL,
          },
        },
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    revalidatePath("/", "layout");

    return { success: true as const, data: chat };
  } catch (error) {
    console.error("Error creating chat with message:", error);
    return {
      success: false as const,
      message: "Error creating chat with message",
    };
  }
}

function stripBinaryDataUrls(content: string): string {
  if (!content.includes("data:")) return content;
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) {
      const lightweight = parsed.map((part) => {
        if (
          part &&
          typeof part === "object" &&
          part.type === "file" &&
          typeof part.url === "string" &&
          part.url.startsWith("data:")
        ) {
          return { ...part, url: "" };
        }
        return part;
      });
      return JSON.stringify(lightweight);
    }
  } catch {
    // Keep plain text content as-is
  }
  return content;
}

export async function getAllChats() {
  try {
    const user = await currentUser();

    if (!user) {
      return { success: false as const, message: "User not found" };
    }

    const chats = await prisma.chat.findMany({
      where: {
        userId: user.id,
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            messageRole: true,
            content: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    const lightweightChats = chats.map((chat) => ({
      ...chat,
      messages: chat.messages.map((m) => ({
        ...m,
        content: stripBinaryDataUrls(m.content),
      })),
    }));

    return { success: true as const, data: lightweightChats };
  } catch (error) {
    console.error("Error getting all chats:", error);
    return { success: false as const, message: "Error getting all chats" };
  }
}

export async function getChatById(chatId: string) {
  try {
    const user = await currentUser();

    if (!user) {
      return { success: false as const, message: "User not found" };
    }

    const chat = await prisma.chat.findFirst({
      where: {
        id: chatId,
        userId: user.id,
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return { success: true as const, data: chat };
  } catch (error) {
    console.error("Error getting chat by id:", error);
    return { success: false as const, message: "Error getting chat by id" };
  }
}

export async function deleteChat(chatId: string) {
  try {
    const user = await currentUser();

    if (!user) {
      return { success: false as const, message: "User not found" };
    }

    const result = await prisma.chat.deleteMany({
      where: {
        id: chatId,
        userId: user.id,
      },
    });

    if (result.count === 0) {
      return { success: false as const, message: "Chat not found" };
    }

    revalidatePath("/", "layout");

    return { success: true as const, data: { id: chatId } };
  } catch (error) {
    console.error("Error deleting chat:", error);
    return { success: false as const, message: "Error deleting chat" };
  }
}

export async function renameChat(chatId: string, title: string) {
  try {
    const user = await currentUser();
    if (!user) return { success: false as const, message: "User not found" };

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return { success: false as const, message: "Title cannot be empty" };
    }

    const chat = await prisma.chat.update({
      where: { id: chatId, userId: user.id },
      data: { title: trimmedTitle },
    });

    revalidatePath("/", "layout");
    return { success: true as const, data: chat };
  } catch (error) {
    console.error("Error renaming chat:", error);
    return { success: false as const, message: "Error renaming chat" };
  }
}

export async function deleteMessagesFrom(chatId: string, messageId: string) {
  try {
    const user = await currentUser();
    if (!user) return { success: false as const, message: "User not found" };

    const chat = await prisma.chat.findFirst({
      where: { id: chatId, userId: user.id },
      select: { id: true },
    });

    if (!chat) {
      return { success: false as const, message: "Chat not found" };
    }

    const targetMessage = await prisma.message.findFirst({
      where: { id: messageId, chatId },
      select: { createdAt: true },
    });

    if (targetMessage) {
      await prisma.message.deleteMany({
        where: {
          chatId,
          createdAt: { gte: targetMessage.createdAt },
        },
      });
    }

    return { success: true as const };
  } catch (error) {
    console.error("Error deleting messages:", error);
    return { success: false as const, message: "Error deleting messages" };
  }
}

export async function updateUserProfile({
  name,
  image,
}: {
  name?: string;
  image?: string | null;
}) {
  try {
    const user = await currentUser();
    if (!user) return { success: false as const, message: "User not found" };

    const trimmedName = name?.trim();
    if (name !== undefined && !trimmedName) {
      return { success: false as const, message: "Name cannot be empty" };
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(trimmedName && { name: trimmedName }),
        ...(image !== undefined && { image }),
      },
      select: { id: true, name: true, email: true, image: true },
    });

    revalidatePath("/", "layout");
    return { success: true as const, data: updated };
  } catch (error) {
    console.error("Error updating profile:", error);
    return { success: false as const, message: "Error updating profile" };
  }
}
