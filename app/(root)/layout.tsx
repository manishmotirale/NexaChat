import { currentUser, requireAuth } from "@/modules/auth/actions";
import ChatSidebar from "@/modules/chat/components/chat-sidebar";
import { SidebarProvider } from "@/components/providers/sidebar-provider";
import Header from "@/components/header";
import React from "react";

interface LayoutUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

function LayoutContent({
  children,
  user,
}: {
  children: React.ReactNode;
  user: LayoutUser | null;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <ChatSidebar user={user} />
      <main className="flex-1 overflow-hidden flex flex-col min-w-0 transition-all duration-200">
        <Header />
        <div className="flex-1 overflow-hidden">{children}</div>
      </main>
    </div>
  );
}

const Layout = async ({ children }: { children: React.ReactNode }) => {
  const session = await requireAuth();
  const user = (await currentUser()) ?? session?.user ?? null;

  return (
    <SidebarProvider>
      <LayoutContent user={user}>{children}</LayoutContent>
    </SidebarProvider>
  );
};

export default Layout;
