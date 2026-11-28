"use client";
import Modal from "@/components/ui/modal";
import { useDeleteChat } from "@/modules/hooks/use-chats";
import React from "react";
import { toast } from "sonner";

interface DeleteChatModelProps {
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  chatId: string | null;
}

const DeleteChatModel: React.FC<DeleteChatModelProps> = ({
  isModalOpen,
  setIsModalOpen,
  chatId,
}) => {
  const { mutateAsync, isPending } = useDeleteChat(chatId);

  const handleDelete = async () => {
    try {
      await mutateAsync();
      toast.success("Chat deleted successfully");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to delete Chat:", error);
    }
  };

  return (
    <Modal
      title="Delete Chat"
      description="Are you sure you want to delete this chat? This action cannot be undone."
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      onSubmit={handleDelete}
      submitText={isPending ? "Deleting..." : "Delete"}
      submitVariant="destructive"
      isLoading={isPending}
    >
      <p className="text-sm text-muted-foreground">
        Once deleted, all messages and history in this chat will be permanently
        removed.
      </p>
    </Modal>
  );
};

export default DeleteChatModel;
