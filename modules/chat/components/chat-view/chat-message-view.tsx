// modules/chat/components/chat-view/chat-message-view.tsx
"use client";
import React, { useState } from "react";
import ChatWelcomeTabs from "./chat-welcome-tabs";
import ChatMessageForm from "./chat-message-form";

interface User {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface ChatMessageViewProps {
  user: User | null;
}

const ChatMessageView: React.FC<ChatMessageViewProps> = ({ user }) => {
  const [message, setMessage] = useState("");

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="flex-1 flex flex-col items-center justify-center w-full py-4 sm:py-8">
        <ChatWelcomeTabs
          userName={user?.name || "Friend"}
          onMessageSelect={setMessage}
        />
        <div className="w-full pt-3">
          <ChatMessageForm message={message} onMessageChange={setMessage} />
        </div>
      </div>
    </div>
  );
};

export default ChatMessageView;
