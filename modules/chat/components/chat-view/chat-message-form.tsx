// modules/chat/components/chat-view/chat-message-form.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpIcon,
  PaperclipIcon,
  UploadCloudIcon,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useAIModels } from "@/modules/hooks/use-ai-models";
import { ModelSelector } from "./model-selector";
import { PersonaSelector } from "./persona-selector";
import { AttachmentPreviewStrip } from "./attachment-strip";
import { useCreateChat } from "@/modules/hooks/use-chats";
import {
  ACCEPTED_FILE_TYPES,
  buildMessagePayload,
  processFilesForAttachment,
  type ChatAttachment,
} from "@/lib/attachments";
import type { PersonaId } from "@/lib/prompt";
import { cn } from "@/lib/utils";

interface ChatMessageFormProps {
  message?: string;
  onMessageChange?: (message: string) => void;
}

export default function ChatMessageForm({
  message: controlledMessage,
  onMessageChange,
}: ChatMessageFormProps) {
  const { data: modelsData, isPending: isModelsPending } = useAIModels();
  const modelsList = modelsData?.models ?? [];

  const [internalMessage, setInternalMessage] = useState("");
  const message = controlledMessage ?? internalMessage;
  const setMessage = onMessageChange ?? setInternalMessage;

  const [selectedModel, setSelectedModel] = useState<string>("");
  const [persona, setPersona] = useState<PersonaId>("default");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const effectiveModel = selectedModel || modelsList[0]?.id || "";
  const activeModelObj = modelsList.find((m) => m.id === effectiveModel);
  const firstVisionModel = modelsList.find((m) => m.supportsVision);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync, isPending: isChatPending } = useCreateChat();

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 220)}px`;
  }, [message]);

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

      // Automatically switch to a vision-capable model when an image or PDF is attached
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

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const { text, fileParts } = buildMessagePayload(message, attachments);
    if ((!text && fileParts.length === 0) || isChatPending) return;

    let targetModel = effectiveModel;
    if (
      fileParts.length > 0 &&
      !activeModelObj?.supportsVision &&
      firstVisionModel
    ) {
      targetModel = firstVisionModel.id;
      setSelectedModel(firstVisionModel.id);
    }

    if (!targetModel) {
      toast.error("Please select a model first");
      return;
    }

    try {
      await mutateAsync({
        content: text,
        model: targetModel,
        files: fileParts,
        persona,
      });
      setMessage("");
      setAttachments([]);
    } catch (error: unknown) {
      console.error("Error sending message:", error);
    }
  };

  const canSend =
    (message.trim().length > 0 || attachments.length > 0) &&
    Boolean(effectiveModel) &&
    !isChatPending;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-5">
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
            "relative rounded-2xl border bg-card/95 backdrop-blur-xl shadow-lg shadow-black/5 dark:shadow-black/20 transition-all duration-200",
            isDragging
              ? "border-primary ring-2 ring-primary/30 bg-primary/5"
              : "border-border/75 hover:border-border",
            "focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 focus-within:shadow-xl",
            isChatPending && "opacity-80",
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
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onPaste={handlePaste}
            placeholder="Ask NexaChat anything, or paste/drop images, PDFs & code..."
            rows={1}
            className={cn(
              "w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed outline-none",
              "placeholder:text-muted-foreground/65 min-h-[52px] max-h-[220px]",
              isChatPending && "cursor-not-allowed",
            )}
            disabled={isChatPending}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />

          {/* Character count indicator for long messages */}
          {message.length > 800 && (
            <div className="absolute top-2.5 right-4 text-[10px] text-muted-foreground/60">
              {message.length}
            </div>
          )}

          {/* Bottom bar */}
          <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1.5 border-t border-border/30">
            <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
              {/* Attach media/file button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isChatPending}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-background/60 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
                title="Attach images, PDFs, or code/text files"
                aria-label="Attach media or files"
              >
                <PaperclipIcon className="h-3.5 w-3.5" />
              </button>

              {isModelsPending ? (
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
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Send button */}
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
                {isChatPending ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <ArrowUpIcon className="h-4 w-4 stroke-[2.5]" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-2.5 text-[11px] text-muted-foreground/65">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-muted/70 font-mono text-[10px]">
              Enter
            </kbd>{" "}
            send
          </span>
          <span>·</span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-muted/70 font-mono text-[10px]">
              Shift+Enter
            </kbd>{" "}
            new line
          </span>
          <span>·</span>
          <span>Drop or paste images, PDFs & code files</span>
        </div>
      </form>
    </div>
  );
}
