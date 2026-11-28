/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import {
  FileCode2Icon,
  FileTextIcon,
  XIcon,
  EyeIcon,
  DownloadIcon,
  ZoomInIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  type ChatAttachment,
  formatFileSize,
} from "@/lib/attachments";
import type { AIModel } from "@/modules/hooks/use-ai-models";

interface AttachmentPreviewStripProps {
  attachments: ChatAttachment[];
  onRemove: (id: string) => void;
  selectedModel?: AIModel;
  visionModel?: AIModel;
  onSwitchToVision?: (modelId: string) => void;
}

export function AttachmentPreviewStrip({
  attachments,
  onRemove,
  selectedModel,
  visionModel,
  onSwitchToVision,
}: AttachmentPreviewStripProps) {
  if (attachments.length === 0) return null;

  const hasVisualMedia = attachments.some(
    (a) => a.kind === "image" || a.kind === "pdf",
  );
  const showVisionHint =
    hasVisualMedia && selectedModel && !selectedModel.supportsVision;

  return (
    <div className="px-3 pt-3 pb-1 space-y-2">
      <div className="flex flex-wrap gap-2">
        {attachments.map((att) => (
          <div
            key={att.id}
            className="group relative flex items-center gap-2 rounded-xl border border-border/70 bg-muted/40 p-1.5 pr-7 max-w-[220px]"
          >
            {att.kind === "image" ? (
              <img
                src={att.url}
                alt={att.filename}
                className="h-11 w-11 rounded-lg object-cover border border-border/40 shrink-0"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {att.kind === "pdf" ? (
                  <FileTextIcon className="h-5 w-5" />
                ) : (
                  <FileCode2Icon className="h-5 w-5" />
                )}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-foreground truncate">
                {att.filename}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {formatFileSize(att.size)} ·{" "}
                {att.kind === "text" ? "Text/Code" : att.kind.toUpperCase()}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRemove(att.id)}
              className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-background/90 text-muted-foreground hover:text-destructive border border-border/60 transition-colors cursor-pointer"
              title="Remove attachment"
              aria-label={`Remove ${att.filename}`}
            >
              <XIcon className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {showVisionHint && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-600 dark:text-amber-300">
          <div className="flex items-center gap-1.5">
            <EyeIcon className="h-3.5 w-3.5 shrink-0" />
            <span>
              <strong>{selectedModel.name}</strong> may not support image/PDF
              inputs.
            </span>
          </div>
          {visionModel && onSwitchToVision && (
            <button
              type="button"
              onClick={() => onSwitchToVision(visionModel.id)}
              className="rounded-lg bg-amber-500/20 hover:bg-amber-500/30 px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Switch to {visionModel.name.split(":")[0]}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface MessageMediaPartProps {
  url: string;
  mediaType?: string;
  filename?: string;
  isUser: boolean;
}

export function MessageMediaPart({
  url,
  mediaType = "",
  filename = "attachment",
  isUser,
}: MessageMediaPartProps) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const isImage =
    mediaType.startsWith("image/") || url.startsWith("data:image/");

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (isImage) {
    return (
      <>
        <div
          className={`flex ${isUser ? "justify-end" : "justify-start"}`}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="group/img relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-transform hover:scale-[1.01] cursor-pointer max-w-xs sm:max-w-sm"
            title="Click to zoom"
          >
            <img
              src={url}
              alt={filename}
              className="max-h-72 w-auto object-contain"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover/img:bg-black/30 transition-colors">
              <ZoomInIcon className="h-6 w-6 text-white opacity-0 group-hover/img:opacity-100 transition-opacity drop-shadow" />
            </div>
          </button>
        </div>

        <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between gap-4 pr-6 text-sm">
                <span className="truncate">{filename}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  className="shrink-0 cursor-pointer"
                >
                  <DownloadIcon className="h-3.5 w-3.5 mr-1.5" />
                  Download
                </Button>
              </DialogTitle>
            </DialogHeader>
            <div className="flex items-center justify-center max-h-[75vh] overflow-auto rounded-xl bg-muted/30 p-2">
              <img
                src={url}
                alt={filename}
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className="inline-flex items-center gap-2.5 rounded-xl border border-border/70 bg-card px-3 py-2 text-xs shadow-xs">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileTextIcon className="h-4 w-4" />
        </div>
        <div className="min-w-0 max-w-[200px]">
          <p className="font-medium text-foreground truncate">{filename}</p>
          <p className="text-[10px] text-muted-foreground truncate">
            {mediaType || "File attachment"}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleDownload}
          title="Download file"
          className="cursor-pointer"
        >
          <DownloadIcon className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
