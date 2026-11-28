// modules/chat/components/chat-view/model-selector.tsx
"use client";
import { useState } from "react";
import {
  Brain,
  Check,
  ChevronDown,
  Eye,
  Info,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import type { AIModel } from "@/modules/hooks/use-ai-models";

type CapabilityFilter = "all" | "vision" | "reasoning";

interface ModelSelectorProps {
  models?: AIModel[];
  selectedModelId: string;
  onModelSelect: (modelId: string) => void;
  className?: string;
}

export function ModelSelector({
  models = [],
  selectedModelId,
  onModelSelect,
  className,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedForDetails, setSelectedForDetails] = useState<AIModel | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [capabilityFilter, setCapabilityFilter] =
    useState<CapabilityFilter>("all");

  const selectedModel = models.find((m) => m.id === selectedModelId);

  const fallbackModelLabel = selectedModelId
    ? selectedModelId.split("/").pop()?.replace(/:free$/i, "") || selectedModelId
    : "Select Model";

  const visionCount = models.filter((m) => m.supportsVision).length;
  const reasoningCount = models.filter((m) => m.supportsReasoning).length;

  const formatContextLength = (length: number | undefined): string => {
    if (!length) return "N/A";
    if (length >= 1000000) return `${(length / 1000000).toFixed(1)}M`;
    if (length >= 1000) return `${(length / 1000).toFixed(0)}K`;
    return length.toString();
  };

  const isFreeModel = (model: AIModel): boolean => {
    const promptPrice = parseFloat(String(model?.pricing?.prompt ?? "0"));
    const completionPrice = parseFloat(
      String(model?.pricing?.completion ?? "0"),
    );
    return promptPrice === 0 && completionPrice === 0;
  };

  const openModelDetails = (model: AIModel, e: React.MouseEvent): void => {
    e.stopPropagation();
    setSelectedForDetails(model);
    setDetailsOpen(true);
  };

  const filteredModels = models.filter((model) => {
    if (capabilityFilter === "vision" && !model.supportsVision) return false;
    if (capabilityFilter === "reasoning" && !model.supportsReasoning)
      return false;

    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      model.name?.toLowerCase().includes(query) ||
      model.description?.toLowerCase().includes(query) ||
      model.id?.toLowerCase().includes(query)
    );
  });

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          className={cn(
            "group/button inline-flex h-7 shrink-0 cursor-pointer items-center justify-between gap-1.5 rounded-lg border border-border/40 bg-background/50 px-2.5 text-xs font-medium transition-colors hover:bg-accent/80 focus:outline-none",
            className,
          )}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="h-3 w-3 shrink-0 text-primary" />
            <span className="truncate max-w-[150px]">
              {selectedModel?.name || fallbackModelLabel}
            </span>
            {selectedModel?.supportsVision && (
              <Eye
                className="h-3 w-3 shrink-0 text-sky-500"
                aria-label="Supports images"
              />
            )}
          </div>
          <ChevronDown className="h-3 w-3 shrink-0 opacity-50" />
        </PopoverTrigger>

        <PopoverContent
          className="w-[min(22rem,calc(100vw-2rem))] p-0 border-border/80"
          align="start"
        >
          <div className="p-2 space-y-2 border-b border-border/40">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Filter free models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-xs"
              />
            </div>

            {/* Capability filter tabs */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCapabilityFilter("all")}
                className={cn(
                  "px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer",
                  capabilityFilter === "all"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                All ({models.length})
              </button>
              <button
                type="button"
                onClick={() => setCapabilityFilter("vision")}
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer",
                  capabilityFilter === "vision"
                    ? "bg-sky-500/20 text-sky-500 border border-sky-500/30"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Eye className="h-3 w-3" />
                Vision ({visionCount})
              </button>
              <button
                type="button"
                onClick={() => setCapabilityFilter("reasoning")}
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer",
                  capabilityFilter === "reasoning"
                    ? "bg-violet-500/20 text-violet-400 border border-violet-500/30"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Brain className="h-3 w-3" />
                Reasoning ({reasoningCount})
              </button>
            </div>
          </div>

          <ScrollArea className="h-[300px]">
            <div className="p-1 space-y-0.5">
              {filteredModels.length === 0 ? (
                <div className="px-2 py-6 text-center text-xs text-muted-foreground">
                  No matching free models found
                </div>
              ) : (
                filteredModels.map((model) => (
                  <div
                    key={model.id}
                    className={cn(
                      "relative flex cursor-pointer select-none items-start gap-2 rounded-lg px-2 py-2 text-xs transition-colors hover:bg-accent/80",
                      selectedModelId === model.id && "bg-accent",
                    )}
                    onClick={() => {
                      onModelSelect(model.id);
                      setOpen(false);
                      setSearchQuery("");
                    }}
                  >
                    <Check
                      className={cn(
                        "h-3.5 w-3.5 mt-0.5 shrink-0 text-primary",
                        selectedModelId === model.id
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold truncate max-w-[175px]">
                          {model.name}
                        </span>
                        {isFreeModel(model) && (
                          <Badge
                            variant="secondary"
                            className="h-3.5 px-1 text-[9px] font-bold"
                          >
                            FREE
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                        {model.supportsVision && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-sky-500/15 px-1.5 py-0.5 font-medium text-sky-500">
                            <Eye className="h-2.5 w-2.5" />
                            Vision
                          </span>
                        )}
                        {model.supportsReasoning && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-violet-500/15 px-1.5 py-0.5 font-medium text-violet-400">
                            <Brain className="h-2.5 w-2.5" />
                            Reasoning
                          </span>
                        )}
                        {model.context_length ? (
                          <span className="text-muted-foreground">
                            {formatContextLength(model.context_length)} ctx
                          </span>
                        ) : null}
                      </div>
                      {model.description && (
                        <p className="text-[11px] text-muted-foreground line-clamp-1">
                          {model.description}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 shrink-0 opacity-60 hover:opacity-100 cursor-pointer"
                      onClick={(e) => openModelDetails(model, e)}
                      aria-label={`Details for ${model.name}`}
                    >
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </PopoverContent>
      </Popover>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" />
              {selectedForDetails?.name}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Model Specifications & Capabilities
            </DialogDescription>
          </DialogHeader>
          {selectedForDetails && (
            <div className="space-y-4 text-xs pt-2">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="text-[10px] font-bold">
                  FREE
                </Badge>
                {selectedForDetails.supportsVision && (
                  <Badge
                    variant="outline"
                    className="text-[10px] border-sky-500/40 text-sky-500 gap-1"
                  >
                    <Eye className="h-3 w-3" />
                    Vision / Images
                  </Badge>
                )}
                {selectedForDetails.supportsReasoning && (
                  <Badge
                    variant="outline"
                    className="text-[10px] border-violet-500/40 text-violet-400 gap-1"
                  >
                    <Brain className="h-3 w-3" />
                    Reasoning
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {selectedForDetails.description || "No description provided."}
              </p>
              <Separator />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                    Context Limit
                  </span>
                  <span className="font-semibold">
                    {formatContextLength(selectedForDetails.context_length)}{" "}
                    tokens
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                    Model ID
                  </span>
                  <code className="bg-muted px-1.5 py-0.5 rounded text-[10px] truncate block">
                    {selectedForDetails.id}
                  </code>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
