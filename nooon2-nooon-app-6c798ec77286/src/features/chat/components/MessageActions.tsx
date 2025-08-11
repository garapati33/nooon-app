"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../../components/ui/alert-dialog";
import { Textarea } from "../../../components/ui/textarea";
import { useChat } from "@/features/chat/hooks/useChat";
import {
  editMessage,
  deleteMessage,
} from "@/actions/campaign/hotelCampaignActions";
import { toast } from "sonner";

export function EditAlert({ hotelId }: { hotelId: string }) {
  const { actionMessage, optimisticUpdateMessage } = useChat((state) => state);
  const [disabled, setDisabled] = useState(true);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const handleEdit = () => {
    if (messageRef.current?.value && actionMessage?.id) {
      if (messageRef.current.value.length > 0) {
        const newMessage = {
          ...actionMessage,
          content: messageRef.current.value,
          is_edited: true,
        };
        optimisticUpdateMessage(newMessage);
        editMessage({
          messageId: actionMessage.id,
          content: messageRef.current.value,
          hotelId,
        });
      }
    } else {
      document.getElementById("trigger-edit")?.click();
      document.getElementById("trigger-delete")?.click();
    }
  };
  const handleChange = () => {
    const currentText = messageRef.current?.value;
    const isChanged = currentText !== actionMessage?.content;
    setDisabled(!isChanged);
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button id="trigger-edit" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Edit message?</AlertDialogTitle>
          <AlertDialogDescription>
            <Textarea
              ref={messageRef}
              onChange={handleChange}
              defaultValue={actionMessage?.content}
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={disabled} onClick={handleEdit}>
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const DeleteAlert = ({ hotelId }: { hotelId: string }) => {
  const { actionMessage, optimisticDeleteMessage } = useChat((state) => state);

  const handleDelete = () => {
    if (actionMessage?.id) {
      optimisticDeleteMessage(actionMessage.id);
      deleteMessage({ messageId: actionMessage.id, hotelId });
      toast.success("Message deleted", { position: "bottom-left" });
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button id="trigger-delete" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete message?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your
            message.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
