"use client";

import React, { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CHAT_PERSONAS, type PersonaId } from "@/lib/prompt";
import { CheckIcon, SlidersHorizontalIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface PersonaSelectorProps {
  value: PersonaId;
  onChange: (persona: PersonaId) => void;
}

export function PersonaSelector({ value, onChange }: PersonaSelectorProps) {
  const [open, setOpen] = useState(false);
  const active =
    CHAT_PERSONAS.find((p) => p.id === value) ?? CHAT_PERSONAS[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors hover:bg-accent/80 focus:outline-none",
          value !== "default"
            ? "border-primary/40 bg-primary/10 text-primary"
            : "border-border/40 bg-background/50 text-muted-foreground hover:text-foreground",
        )}
        title="Response style"
      >
        <SlidersHorizontalIcon className="h-3 w-3 shrink-0" />
        <span className="hidden sm:inline">{active.label}</span>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-1.5 border-border/80" align="start">
        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Response Style
        </div>
        <div className="space-y-0.5">
          {CHAT_PERSONAS.map((persona) => {
            const isSelected = persona.id === value;
            return (
              <button
                type="button"
                key={persona.id}
                onClick={() => {
                  onChange(persona.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent cursor-pointer",
                  isSelected && "bg-accent",
                )}
              >
                <CheckIcon
                  className={cn(
                    "h-3.5 w-3.5 mt-0.5 shrink-0 text-primary",
                    isSelected ? "opacity-100" : "opacity-0",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-foreground">
                    {persona.label}
                  </div>
                  <div className="text-[10px] text-muted-foreground leading-snug">
                    {persona.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
