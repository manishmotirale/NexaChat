"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type FileUIPart, type UIMessage } from "ai";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useGetChatById } from "@/modules/hooks/use-chats";
import { useAIModels } from "@/modules/hooks/use-ai-models";
import { deleteMessagesFrom } from "@/modules/actions";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  ArrowUpIcon,
  SquareIcon,
  CopyIcon,
  EditIcon,
  CheckIcon,
  XIcon,
  RefreshCwIcon,
  PaperclipIcon,
  UploadCloudIcon,
  AlertCircleIcon,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";

import { ModelSelector } from "../chat-view/model-selector";
import { PersonaSelector } from "../chat-view/persona-selector";
import {
  AttachmentPreviewStrip,
  MessageMediaPart,
} from "../chat-view/attachment-strip";
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
} from "@/components/ai-elements/message";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import {
  ACCEPTED_FILE_TYPES,
  buildMessagePayload,
  processFilesForAttachment,
  type ChatAttachment,
} from "@/lib/attachments";
import { CHAT_PERSONAS, type PersonaId } from "@/lib/prompt";
import { toast } from "sonner";

interface DBMessage {
  id: string;
  content: string;
  messageRole: "USER" | "ASSISTANT" | string;
  model?: string | null;
  createdAt: string | Date;
}

type MessagePartShape = {
  type: string;
  text?: string;
  url?: string;
  mediaType?: string;
  filename?: string;
  [key: string]: unknown;
};

function parseMessageToUI(msg: DBMessage): UIMessage {
  const basePart = { type: "text" as const, text: msg.content };
  const role: UIMessage["role"] =
    msg.messageRole.toLowerCase() === "assistant" ? "assistant" : "user";

  try {
    const parts = JSON.parse(msg.content);
    return {
      id: msg.id,
      role,
      parts: Array.isArray(parts) ? parts : [basePart],
    };
  } catch {
    return {
      id: msg.id,
      role,
      parts: [basePart],
    };
  }
}

function formatShortModelName(modelId?: string | null): string | null {
  if (!modelId) return null;
  if (modelId === "openrouter/free") return "Free Router";
  const last = modelId.split("/").pop() || modelId;
  return last.replace(/:free$/i, "");
}

function hasVisibleMessageContent(message: UIMessage): boolean {
  return message.parts.some((p) => {
    const part = p as MessagePartShape;
    if (part.type === "file" && typeof part.url === "string") return true;
    if (
      (part.type === "text" || part.type === "reasoning") &&
      typeof part.text === "string" &&
      part.text.trim().length > 0
    ) {
      return true;
    }
    return false;
  });
}

function ChatMessageRow({
  message,
  modelLabel,
  isStreamingMessage,
  isLastAssistant,
  onEdit,
  onRegenerate,
}: {
  message: UIMessage;
  modelLabel?: string | null;
  isStreamingMessage: boolean;
  isLastAssistant: boolean;
  onEdit: (messageId: string, newText: string, fileParts: FileUIPart[]) => void;
  onRegenerate: (messageId: string) => void;
}) {
  const parts = message.parts as MessagePartShape[];
  const fileParts = parts.filter(
    (p): p is MessagePartShape & { url: string } =>
      p.type === "file" && typeof p.url === "string",
  );
  const textParts = parts.filter(
    (p) => p.type === "text" && typeof p.text === "string",
  );
  const reasoningParts = parts.filter(
    (p) =>
      p.type === "reasoning" &&
      typeof p.text === "string" &&
      p.text.trim().length > 0,
  );

  const combinedText = textParts
    .map((p) => p.text || "")
    .join("\n\n")
    .trim();

  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editText, setEditText] = useState(combinedText);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [isEditing]);

  const handleCopy = async () => {
    if (!combinedText) return;
    try {
      await navigator.clipboard.writeText(combinedText);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
      toast.error("Failed to copy message");
    }
  };

  const handleEditStart = () => {
    setEditText(combinedText);
    setIsEditing(true);
  };

  const handleEditSave = () => {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== combinedText) {
      const preservedFiles: FileUIPart[] = fileParts.map((f) => ({
        type: "file",
        url: f.url,
        mediaType: f.mediaType || "application/octet-stream",
        filename: f.filename,
      }));
      onEdit(message.id, trimmed, preservedFiles);
    }
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setEditText(combinedText);
    setIsEditing(false);
  };

  const isUser = message.role === "user";
  const isReasoningStreaming =
    isStreamingMessage &&
    reasoningParts.length > 0 &&
    combinedText.length === 0;

  return (
    <div className="group/row w-full">
      {!isUser && (
        <div className="flex items-center gap-2 mb-2">
          <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-white shadow-xs">
            <Image
              src="/logo.png"
              alt="NexaChat"
              fill
              sizes="24px"
              className="object-cover"
            />
          </div>
          <span className="text-xs font-semibold tracking-tight text-foreground">
            NexaChat
          </span>
          {modelLabel && (
            <span className="rounded-md border border-border/60 bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground truncate max-w-[180px]">
              {modelLabel}
            </span>
          )}
        </div>
      )}

      <div className={cn(!isUser && "pl-0 sm:pl-8")}>
        {/* Attached media (images/PDFs) */}
        {fileParts.length > 0 && (
          <div
            className={cn(
              "flex flex-wrap gap-2 mb-2",
              isUser ? "justify-end" : "justify-start",
            )}
          >
            {fileParts.map((part, idx) => (
              <MessageMediaPart
                key={`${message.id}-file-${idx}`}
                url={part.url}
                mediaType={part.mediaType}
                filename={part.filename}
                isUser={isUser}
              />
            ))}
          </div>
        )}

        {/* Reasoning accordion for assistant */}
        {!isUser &&
          reasoningParts.map((part, idx) => (
            <Reasoning
              key={`${message.id}-reasoning-${idx}`}
              isStreaming={
                isReasoningStreaming && idx === reasoningParts.length - 1
              }
            >
              <ReasoningTrigger />
              <ReasoningContent>{part.text ?? ""}</ReasoningContent>
            </Reasoning>
          ))}

        {/* Text body */}
        {(combinedText || isEditing) && (
          <Message from={message.role}>
            <MessageContent>
              {isEditing && isUser ? (
                <div className="w-full min-w-[260px] sm:min-w-[360px]">
                  <textarea
                    ref={textareaRef}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full resize-none bg-background border border-border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleEditSave();
                      }
                      if (e.key === "Escape") {
                        handleEditCancel();
                      }
                    }}
                    onInput={(e) => {
                      const target = e.currentTarget;
                      target.style.height = "auto";
                      target.style.height = `${target.scrollHeight}px`;
                    }}
                  />
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={handleEditSave}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
                    >
                      <CheckIcon className="h-3 w-3" />
                      Resend
                    </button>
                    <button
                      type="button"
                      onClick={handleEditCancel}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors cursor-pointer"
                    >
                      <XIcon className="h-3 w-3" />
                      Cancel
                    </button>
                    <span className="text-[10px] text-muted-foreground ml-1">
                      Enter to resend · Esc to cancel
                    </span>
                  </div>
                </div>
              ) : (
                <MessageResponse isAnimating={isStreamingMessage && !isUser}>
                  {combinedText}
                </MessageResponse>
              )}
            </MessageContent>
          </Message>
        )}

        {/* Action toolbar */}
        {!isEditing && combinedText && !isStreamingMessage && (
          <div
            className={cn(
              "flex mt-1.5 transition-opacity duration-200",
              isUser
                ? "justify-end opacity-60 sm:opacity-0 sm:group-hover/row:opacity-100 focus-within:opacity-100"
                : "justify-start opacity-75 sm:opacity-60 sm:group-hover/row:opacity-100 focus-within:opacity-100",
            )}
          >
            <MessageActions>
              <MessageAction
                onClick={handleCopy}
                tooltip={copied ? "Copied!" : "Copy message"}
                label="Copy"
                className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {copied ? (
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <CopyIcon className="h-3.5 w-3.5" />
                )}
              </MessageAction>
              {isUser && (
                <MessageAction
                  onClick={handleEditStart}
                  tooltip="Edit and resend"
                  label="Edit"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <EditIcon className="h-3.5 w-3.5" />
                </MessageAction>
              )}
              {!isUser && isLastAssistant && (
                <MessageAction
                  onClick={() => onRegenerate(message.id)}
                  tooltip="Regenerate response"
                  label="Regenerate"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <RefreshCwIcon className="h-3.5 w-3.5" />
                </MessageAction>
              )}
            </MessageActions>
          </div>
        )}
      </div>
    </div>
  );
}

export const MessageViewWithForm = ({ chatId }: { chatId: string }) => {
  const { data: chatData, isPending } = useGetChatById(chatId);

  if (isPending) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner />
      </div>
    );
  }

  if (!chatData?.success || !chatData?.data) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Chat Not Found
      </div>
    );
  }

  const rawMessages: DBMessage[] = chatData.data.messages ?? [];
  const validMessages = rawMessages.filter((m) =>
    Boolean(m?.id && m?.content?.trim()),
  );
  const initialMessages: UIMessage[] = validMessages.map(parseMessageToUI);
  const initialModelByMessageId: Record<string, string> = {};
  for (const m of validMessages) {
    if (m.model) initialModelByMessageId[m.id] = m.model;
  }

  return (
    <ChatView
      key={chatId}
      chatId={chatId}
      initialMessages={initialMessages}
      initialModel={chatData.data.model}
      initialModelByMessageId={initialModelByMessageId}
    />
  );
};

const ChatView = ({
  chatId,
  initialMessages,
  initialModel,
  initialModelByMessageId,
}: {
  chatId: string;
  initialMessages: UIMessage[];
  initialModel: string | null;
  initialModelByMessageId: Record<string, string>;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldAutoTrigger = searchParams.get("autoTrigger") === "true";
  const initialPersonaParam = searchParams.get("persona");
  const initialPersona: PersonaId = CHAT_PERSONAS.some(
    (p) => p.id === initialPersonaParam,
  )
    ? (initialPersonaParam as PersonaId)
    : "default";

  const hasAutoTriggered = useRef(false);
  const queryClient = useQueryClient();

  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [persona, setPersona] = useState<PersonaId>(initialPersona);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedModel, setSelectedModel] = useState<string | null>(
    initialModel,
  );
  const { data: modelsData, isPending: isModelLoading } = useAIModels();
  const modelsList = modelsData?.models ?? [];
  const hasSelectedInList =
    selectedModel !== null &&
    modelsList.some((m) => m.id === selectedModel);
  const effectiveModel =
    (hasSelectedInList ? selectedModel : null) ||
    modelsList[0]?.id ||
    selectedModel ||
    "";
  const activeModelObj = modelsList.find((m) => m.id === effectiveModel);
  const firstVisionModel = modelsList.find((m) => m.supportsVision);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 220)}px`;
  }, [input]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
      }),
    [],
  );

  const {
    messages,
    setMessages,
    status,
    sendMessage,
    regenerate,
    stop,
    error,
  } = useChat({
    id: chatId,
    messages: initialMessages,
    transport,
    onError: (err) => {
      console.error("Send message failed:", err);
      toast.error(err.message || "Failed to generate response");
    },
    onFinish: () => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["chat", chatId] });
    },
  });

  const isBusy = status === "submitted" || status === "streaming";
  const canSend =
    (input.trim().length > 0 || attachments.length > 0) &&
    Boolean(effectiveModel) &&
    !isBusy;

  const visibleMessages = useMemo(
    () => messages.filter(hasVisibleMessageContent),
    [messages],
  );

  const lastAssistantId = useMemo(() => {
    for (let i = visibleMessages.length - 1; i >= 0; i--) {
      if (visibleMessages[i].role === "assistant") return visibleMessages[i].id;
    }
    return null;
  }, [visibleMessages]);

  const lastRawMessage = messages.at(-1);
  const isWaitingForFirstToken =
    status === "submitted" ||
    (status === "streaming" &&
      (!lastRawMessage ||
        lastRawMessage.role !== "assistant" ||
        !hasVisibleMessageContent(lastRawMessage)));

  const addFiles = async (files: FileList | File[]) => {
    const { added, errors } = await processFilesForAttachment(
      files,
      attachments.length,
    );
    if (errors.length > 0) {
      errors.forEach((err) => toast.error(err));
    }
    if (added.length > 0) {
      setAttachments((prev) => [...prev, ...added]);

      // Automatically switch to a vision model when an image or PDF is attached
      const includesMedia = added.some(
        (a) => a.kind === "image" || a.kind === "pdf",
      );
      if (includesMedia && !activeModelObj?.supportsVision && firstVisionModel) {
        setSelectedModel(firstVisionModel.id);
        toast.info(
          `Switched to ${firstVisionModel.name.split(":")[0]} for image & PDF analysis`,
        );
      }
    }
  };

  const handleFileInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files && e.target.files.length > 0) {
      await addFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === "file") {
        const f = items[i].getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      await addFiles(files);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      await addFiles(e.dataTransfer.files);
    }
  };

  const handleEditMessage = async (
    messageId: string,
    newText: string,
    preservedFiles: FileUIPart[],
  ) => {
    try {
      let targetModel = effectiveModel;
      let targetSupportsVision = Boolean(activeModelObj?.supportsVision);
      if (
        preservedFiles.length > 0 &&
        !targetSupportsVision &&
        firstVisionModel
      ) {
        targetModel = firstVisionModel.id;
        targetSupportsVision = true;
        setSelectedModel(firstVisionModel.id);
      }

      if (!targetModel) {
        toast.error("Please select a model first");
        return;
      }

      const targetIdx = messages.findIndex((m) => m.id === messageId);
      if (targetIdx !== -1) {
        await deleteMessagesFrom(chatId, messageId);
        setMessages(messages.slice(0, targetIdx));
      }

      await sendMessage(
        preservedFiles.length > 0
          ? { text: newText, files: preservedFiles }
          : { text: newText },
        {
          body: {
            chatId,
            model: targetModel,
            supportsVision: targetSupportsVision,
            skipUserMessage: false,
            persona,
          },
        },
      );
    } catch (err) {
      console.error("Failed to edit and resend message:", err);
      toast.error("Failed to resend message");
    }
  };

  const handleRegenerate = async (assistantMessageId?: string) => {
    if (!effectiveModel || isBusy) return;
    try {
      if (assistantMessageId) {
        await deleteMessagesFrom(chatId, assistantMessageId);
      }
      await regenerate({
        messageId: assistantMessageId,
        body: {
          chatId,
          model: effectiveModel,
          supportsVision: Boolean(activeModelObj?.supportsVision),
          skipUserMessage: true,
          persona,
        },
      });
    } catch (err) {
      console.error("Regenerate failed:", err);
      toast.error("Failed to regenerate response");
    }
  };

  useEffect(() => {
    if (!shouldAutoTrigger) return;
    if (hasAutoTriggered.current) return;
    if (!effectiveModel) return;
    if (messages.length === 0) return;
    if (messages.at(-1)?.role !== "user") return;

    hasAutoTriggered.current = true;

    regenerate({
      body: {
        chatId,
        model: effectiveModel,
        supportsVision: Boolean(activeModelObj?.supportsVision),
        skipUserMessage: true,
        persona,
      },
    }).catch((err) => {
      console.error("Auto-trigger failed:", err);
      toast.error("Failed to generate response");
    });

    const params = new URLSearchParams(searchParams.toString());
    params.delete("autoTrigger");
    params.delete("persona");
    const query = params.toString();
    router.replace(`/chat/${chatId}${query ? `?${query}` : ""}`, {
      scroll: false,
    });
  }, [
    shouldAutoTrigger,
    effectiveModel,
    activeModelObj,
    messages,
    chatId,
    persona,
    regenerate,
    router,
    searchParams,
  ]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const { text, fileParts } = buildMessagePayload(input, attachments);
    if ((!text && fileParts.length === 0) || isBusy) return;

    let targetModel = effectiveModel;
    let targetSupportsVision = Boolean(activeModelObj?.supportsVision);
    if (fileParts.length > 0 && !targetSupportsVision && firstVisionModel) {
      targetModel = firstVisionModel.id;
      targetSupportsVision = true;
      setSelectedModel(firstVisionModel.id);
    }

    if (!targetModel) {
      toast.error("Please select a model first");
      return;
    }

    const prevInput = input;
    const prevAttachments = attachments;
    setInput("");
    setAttachments([]);

    try {
      await sendMessage(
        fileParts.length > 0 ? { text, files: fileParts } : { text },
        {
          body: {
            chatId,
            model: targetModel,
            supportsVision: targetSupportsVision,
            skipUserMessage: false,
            persona,
          },
        },
      );
    } catch (err) {
      console.error("Send message failed:", err);
      setInput(prevInput);
      setAttachments(prevAttachments);
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="relative flex flex-col size-full h-full overflow-hidden">
      {/* Scrollable conversation stream */}
      <Conversation className="w-full flex-1 min-h-0">
        <ConversationContent className="max-w-3xl mx-auto w-full px-4 sm:px-6 pt-6 pb-10 gap-6">
          {visibleMessages.length === 0 && !isWaitingForFirstToken ? (
            <ConversationEmptyState
              title="Start the conversation"
              description="Send a message or attach images, PDFs, or code files to get started."
            />
          ) : (
            visibleMessages.map((message) => {
              const msgModelId =
                initialModelByMessageId[message.id] ??
                (message.role === "assistant" ? effectiveModel : null);
              const isCurrentStreaming =
                isBusy &&
                message.role === "assistant" &&
                message.id === messages.at(-1)?.id;

              return (
                <ChatMessageRow
                  key={message.id}
                  message={message}
                  modelLabel={
                    message.role === "assistant"
                      ? formatShortModelName(msgModelId)
                      : null
                  }
                  isStreamingMessage={isCurrentStreaming}
                  isLastAssistant={message.id === lastAssistantId}
                  onEdit={handleEditMessage}
                  onRegenerate={handleRegenerate}
                />
              );
            })
          )}

          {isWaitingForFirstToken && (
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-white shadow-xs">
                <Image
                  src="/logo.png"
                  alt="NexaChat"
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/90 px-3.5 py-1.5 text-xs shadow-xs">
                <Spinner className="h-3.5 w-3.5 text-primary" />
                <span>NexaChat is thinking...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <div className="flex items-start gap-2.5 flex-1 min-w-0">
                <AlertCircleIcon className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="leading-snug">
                  {error.message || "Something went wrong."}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRegenerate()}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-destructive/20 hover:bg-destructive/30 px-3 py-1.5 text-xs font-semibold text-destructive transition-colors cursor-pointer shrink-0"
              >
                <RefreshCwIcon className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {/* Floating bottom composer dock */}
      <div className="shrink-0 w-full bg-gradient-to-t from-background via-background/95 to-transparent pt-3 pb-4 px-4">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit}>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setIsDragging(false);
                }
              }}
              onDrop={handleDrop}
              className={cn(
                "relative rounded-2xl border bg-card/95 backdrop-blur-xl shadow-lg shadow-black/5 dark:shadow-black/25 transition-all duration-200",
                isDragging
                  ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                  : "border-border/75 hover:border-border",
                "focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20",
                isBusy && "opacity-85",
              )}
            >
              {/* Drag-and-drop overlay */}
              {isDragging && (
                <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-background/85 backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <UploadCloudIcon className="h-5 w-5" />
                    Drop images, PDFs, or code files here
                  </div>
                </div>
              )}

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPTED_FILE_TYPES}
                className="hidden"
                onChange={handleFileInputChange}
              />

              {/* Queued media preview strip */}
              <AttachmentPreviewStrip
                attachments={attachments}
                onRemove={(id) =>
                  setAttachments((prev) => prev.filter((a) => a.id !== id))
                }
                selectedModel={activeModelObj}
                visionModel={firstVisionModel}
                onSwitchToVision={(id) => {
                  setSelectedModel(id);
                  toast.success("Switched to a free Vision model");
                }}
              />

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                name="message"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPaste={handlePaste}
                placeholder="Ask a follow-up, or paste/drop images, PDFs & code..."
                disabled={isBusy}
                rows={1}
                className={cn(
                  "w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed outline-none",
                  "placeholder:text-muted-foreground/65 min-h-[48px] max-h-[220px]",
                  isBusy && "cursor-not-allowed",
                )}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
              />

              {/* Character count indicator for long messages */}
              {input.length > 800 && (
                <div className="absolute top-2.5 right-4 text-[10px] text-muted-foreground/60">
                  {input.length}
                </div>
              )}

              {/* Bottom bar */}
              <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1.5 border-t border-border/30">
                <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                  {/* Attach media/file button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isBusy}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-background/60 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
                    title="Attach images, PDFs, or code/text files"
                    aria-label="Attach media or files"
                  >
                    <PaperclipIcon className="h-3.5 w-3.5" />
                  </button>

                  {isModelLoading ? (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Spinner className="h-3 w-3" />
                      <span>Loading models...</span>
                    </div>
                  ) : (
                    <ModelSelector
                      models={modelsList}
                      selectedModelId={effectiveModel}
                      onModelSelect={setSelectedModel}
                    />
                  )}

                  <PersonaSelector value={persona} onChange={setPersona} />

                  {/* Streaming indicator */}
                  {status === "streaming" && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground ml-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Streaming</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Send/Stop button */}
                  {isBusy ? (
                    <button
                      type="button"
                      onClick={stop}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-200 bg-destructive text-white hover:bg-destructive/90 focus:outline-none focus:ring-2 focus:ring-destructive/50 cursor-pointer"
                      title="Stop generation"
                      aria-label="Stop generation"
                    >
                      <SquareIcon className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!canSend}
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
                        "focus:outline-none focus:ring-2 focus:ring-primary/50",
                        canSend
                          ? "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 shadow-md hover:shadow-lg cursor-pointer"
                          : "bg-muted text-muted-foreground cursor-not-allowed",
                      )}
                      title={
                        !effectiveModel
                          ? "Select a model first"
                          : canSend
                            ? "Send message"
                            : "Type a message or attach a file to send"
                      }
                      aria-label="Send message"
                    >
                      <ArrowUpIcon className="h-4 w-4 stroke-[2.5]" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-2 text-[10px] text-muted-foreground/60">
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-muted/60 font-mono text-[9px]">
                  Enter
                </kbd>{" "}
                send
              </span>
              <span>·</span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-muted/60 font-mono text-[9px]">
                  Shift+Enter
                </kbd>{" "}
                new line
              </span>
              <span>·</span>
              <span>Drop or paste images, PDFs & code files</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
