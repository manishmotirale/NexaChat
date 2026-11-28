// components/header.tsx
"use client";
import React from "react";
import { ModeToggle } from "./mode-toggle";
import { DownloadIcon, PanelLeftOpenIcon, Sparkles } from "lucide-react";
import { useSidebar } from "@/components/providers/sidebar-provider";
import { usePathname } from "next/navigation";
import { useGetChats } from "@/modules/hooks/use-chats";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function extractMarkdownText(content?: string | null): string {
  if (!content) return "";
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) {
      return parsed
        .map((part: { type?: string; text?: string; filename?: string }) => {
          if (part.type === "text" && part.text) return part.text;
          if (part.type === "file") {
            return `*[Attachment: ${part.filename || "media"}]*`;
          }
          return "";
        })
        .filter(Boolean)
        .join("\n\n");
    }
  } catch {
    // plain text fallback
  }
  return content;
}

const Header = () => {
  const { isOpen, toggle } = useSidebar();
  const pathname = usePathname();
  const { data: chats = [] } = useGetChats();

  const activeChatId = pathname?.startsWith("/chat/")
    ? pathname.split("/")[2]
    : null;
  const activeChat = activeChatId
    ? chats.find((chat) => chat.id === activeChatId)
    : null;

  const handleExportMarkdown = () => {
    if (!activeChat) return;
    const msgs = activeChat.messages ?? [];
    if (msgs.length === 0) {
      toast.error("No messages to export");
      return;
    }

    const lines = [
      `# ${activeChat.title || "NexaChat Conversation"}`,
      "",
      ...msgs.map((m) => {
        const role = m.messageRole === "ASSISTANT" ? "NexaChat" : "User";
        return `## ${role}\n\n${extractMarkdownText(m.content)}`;
      }),
    ];

    const blob = new Blob([lines.join("\n\n")], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName = (activeChat.title || "nexachat")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    link.href = url;
    link.download = `${safeName || "nexachat"}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Chat exported as Markdown");
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-border/50 bg-background/80 backdrop-blur-xl px-4 py-2 sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        {!isOpen && (
          <button
            type="button"
            onClick={toggle}
            className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
            title="Open sidebar"
            aria-label="Open sidebar"
          >
            <PanelLeftOpenIcon className="h-4 w-4" />
          </button>
        )}
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary border border-primary/15">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-foreground truncate">
          {activeChat?.title || (activeChatId ? "Conversation" : "New Chat")}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {activeChat && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleExportMarkdown}
            className="h-8 gap-1.5 rounded-xl border border-border/60 bg-card/70 px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
            title="Export chat as Markdown"
            aria-label="Export chat as Markdown"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        )}
        <ModeToggle />
      </div>
    </header>
  );
};

export default Header;
