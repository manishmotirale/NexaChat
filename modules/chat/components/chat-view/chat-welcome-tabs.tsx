// modules/chat/components/chat-view/chat-welcome-tabs.tsx
"use client";
import React, { useState } from "react";
import {
  Sparkles,
  Compass,
  Code2,
  GraduationCap,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CHAT_TAB_MESSAGES,
  type WelcomeTabIconKey,
} from "@/modules/chat/constant";

const TAB_ICONS: Record<WelcomeTabIconKey, React.ReactNode> = {
  sparkles: <Sparkles className="h-3.5 w-3.5" />,
  compass: <Compass className="h-3.5 w-3.5" />,
  code: <Code2 className="h-3.5 w-3.5" />,
  learn: <GraduationCap className="h-3.5 w-3.5" />,
};

interface ChatWelcomeTabsProps {
  userName?: string;
  onMessageSelect: (message: string) => void;
}

const ChatWelcomeTabs: React.FC<ChatWelcomeTabsProps> = ({
  userName = "Friend",
  onMessageSelect,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const formattedName = userName.split(" ")[0] || userName;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pt-6 pb-4 space-y-6">
      {/* Hero greeting */}
      <div className="space-y-2.5 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-[11px] font-semibold text-primary">
          <Sparkles className="h-3 w-3" />
          <span>Multi-Model AI · Vision, PDF & Code</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          How can I help,{" "}
          <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
            {formattedName}?
          </span>
        </h1>
        <p className="text-sm text-muted-foreground">
          Pick a starter prompt below or drop an image, PDF, or code file into
          the composer.
        </p>
      </div>

      {/* Category tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CHAT_TAB_MESSAGES.map((tab, index) => {
          const isActive = activeTab === index;
          return (
            <button
              type="button"
              key={tab.tabName}
              onClick={() => setActiveTab(index)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all duration-200 cursor-pointer shrink-0",
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border/60 bg-card/60 text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {TAB_ICONS[tab.iconKey]}
              <span>{tab.tabName}</span>
            </button>
          );
        })}
      </div>

      {/* Prompt suggestion cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {CHAT_TAB_MESSAGES[activeTab].messages.map((message, index) => (
          <button
            type="button"
            key={index}
            onClick={() => onMessageSelect(message)}
            className="group relative flex items-start justify-between gap-3 p-3.5 text-left rounded-2xl border border-border/60 bg-card/60 hover:bg-card hover:border-primary/35 transition-all duration-200 hover:shadow-sm cursor-pointer"
          >
            <span className="text-[13px] text-foreground/85 group-hover:text-foreground transition-colors leading-relaxed">
              {message}
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ChatWelcomeTabs;
