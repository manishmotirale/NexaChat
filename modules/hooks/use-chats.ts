import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createChatWithMessage,
  deleteChat,
  getAllChats,
  getChatById,
  renameChat,
} from "../actions";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import type { FileUIPart } from "ai";

export const useGetChats = () => {
  return useQuery({
    queryKey: ["chats"],
    queryFn: async () => {
      const res = await getAllChats();

      if (!res?.success) {
        throw new Error(res?.message || "Failed to load chats");
      }

      return Array.isArray(res.data) ? res.data : [];
    },
  });
};

export const useGetChatById = (chatId: string) => {
  return useQuery({
    queryKey: ["chat", chatId],
    queryFn: () => getChatById(chatId),
    enabled: Boolean(chatId),
  });
};

export const useCreateChat = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (input: {
      content: string;
      model: string;
      files?: FileUIPart[];
      persona?: string;
    }) => {
      const res = await createChatWithMessage({
        content: input.content,
        model: input.model,
        files: input.files,
      });
      if (!res.success || !res.data) {
        throw new Error(res.message || "Error creating chat");
      }
      return { chat: res.data, persona: input.persona };
    },
    onSuccess: async ({ chat, persona }) => {
      await queryClient.invalidateQueries({ queryKey: ["chats"] });
      const params = new URLSearchParams({ autoTrigger: "true" });
      if (persona && persona !== "default") {
        params.set("persona", persona);
      }
      router.push(`/chat/${chat.id}?${params.toString()}`);
    },
    onError: (error: Error) => {
      console.error("Error creating chat:", error);
      toast.error(error.message || "Error creating chat");
    },
  });
};

export const useDeleteChat = (chatId: string | null) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  return useMutation({
    mutationFn: async () => {
      if (!chatId) {
        throw new Error("No chat selected");
      }
      const res = await deleteChat(chatId);
      if (!res.success) {
        throw new Error(res.message || "Error deleting chat");
      }
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["chats"] });
      if (chatId) {
        queryClient.removeQueries({ queryKey: ["chat", chatId] });
      }
      if (chatId && pathname === `/chat/${chatId}`) {
        router.push("/");
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Error deleting chat");
    },
  });
};

export const useRenameChat = (chatId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title }: { title: string }) => {
      const res = await renameChat(chatId, title);
      if (!res.success) {
        throw new Error(res.message || "Error renaming chat");
      }
      return res.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["chats"] }),
        queryClient.invalidateQueries({ queryKey: ["chat", chatId] }),
      ]);
      toast.success("Chat renamed");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Error renaming chat");
    },
  });
};
