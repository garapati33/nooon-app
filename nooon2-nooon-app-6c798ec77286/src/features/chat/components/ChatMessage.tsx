"use client";

import { Message, useChat, User } from "@/features/chat/hooks/useChat";
import { Hotel } from "@/utils/db/db";
import React, { useState, useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";
import {
  EllipsisVertical,
  FileText,
  FileSpreadsheet,
  File,
} from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../../components/ui/avatar";
import { toast } from "sonner";
import { Dialog, DialogContent } from "../../../components/ui/dialog";
import { getSignedUrls } from "@/utils/supabase/storage/client/getSignedUrls";
import Image from "next/image";

export default function ChatMessage({
  message,
  currentUser,
  influencerId,
  hotel,
}: {
  message: Message;
  currentUser: User;
  influencerId: string;
  hotel: Hotel;
}) {
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);

  useEffect(() => {
    const getSignedUrl = async () => {
      if (message.fileUrl) {
        const [signedUrlResponse] = await getSignedUrls(message.fileUrl);
        if (signedUrlResponse.success) {
          setSignedUrl(signedUrlResponse.signedUrl as string);
        }
      }
    };

    getSignedUrl();
  }, [message.fileUrl]);

  return (
    <div
      className={`mb-3 flex items-start gap-3 ${
        message.senderId === currentUser?.id ? "flex-row-reverse" : "flex-row"
      }`}
    >
      <div
        className={`flex flex-col ${
          message.senderId === currentUser?.id ? "items-end" : "items-start"
        }`}
      >
        {message.sender.id !== currentUser?.id && (
          <div className="mb-2 flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {message.sender.id === influencerId
                ? message.sender.name
                : hotel.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {new Date(message.createdAt).toLocaleString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })}
            </span>
          </div>
        )}
        <div className="group flex items-center gap-2">
          {message.senderId === currentUser?.id && (
            <div className="invisible group-hover:visible">
              <MessageMenu message={message} />
            </div>
          )}
          {message.is_edited && message.senderId === currentUser?.id && (
            <span className="ml-2 text-xs opacity-70">(edited)</span>
          )}
          {/* <Avatar className="h-8 w-8">
            <AvatarImage src={message.senderId === currentUser?.id ? currentUser?.avatarUrl : hotel.imageUrl ?? ''} />
               <AvatarFallback>
                {message.senderId === currentUser?.id ? currentUser?.name?.charAt(0) : hotel.name?.charAt(0) ?? '?'}
               </AvatarFallback>
            </Avatar> */}
          {message.fileUrl && (
            <div className="mt-2">
              {message.fileType?.startsWith("image/") ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={signedUrl || message.fileUrl}
                    alt="Attached image"
                    className="max-w-[200px] cursor-pointer rounded-lg hover:opacity-90"
                    onClick={() => setIsImageOpen(true)}
                  />
                  <Dialog open={isImageOpen} onOpenChange={setIsImageOpen}>
                    <DialogContent className="max-h-[90vh] max-w-[90vw] p-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={signedUrl || message.fileUrl}
                        alt="Full size image"
                        className="h-full w-full object-contain"
                      />
                    </DialogContent>
                  </Dialog>
                </>
              ) : (
                <a
                  href={signedUrl || message.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
                >
                  <FileIcon fileType={message.fileType || ""} />
                  <span>{message.fileName || "Download file"}</span>
                </a>
              )}
            </div>
          )}
          {!message.fileUrl && (
            <div
              className={`break-words rounded-lg p-3 ${
                message.senderId === currentUser?.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              }`}
            >
              {message.content}
            </div>
          )}
          {message.is_edited && message.senderId !== currentUser?.id && (
            <span className="ml-2 text-xs opacity-70">(edited)</span>
          )}
        </div>
      </div>
    </div>
  );
}

const MessageMenu = ({ message }: { message: Message }) => {
  const setActionMessage = useChat((state) => state.setActionMessage);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="h-4 w-4 text-muted-foreground hover:text-foreground">
        <EllipsisVertical className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="left" align="start" className="w-[200px]">
        <DropdownMenuLabel>Action</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {!message.fileUrl && (
          <DropdownMenuItem
            onClick={() => {
              document.getElementById("trigger-edit")?.click();
              setActionMessage(message);
            }}
          >
            Edit
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() => {
            document.getElementById("trigger-delete")?.click();
            setActionMessage(message);
          }}
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const FileIcon = ({ fileType }: { fileType: string }) => {
  if (fileType.startsWith("image/")) {
    return null; // Images will be displayed directly
  }
  // Return appropriate icon based on file type
  switch (fileType) {
    case "application/pdf":
      return <FileText className="h-5 w-5" />;
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return <FileText className="h-5 w-5" />;
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      return <FileSpreadsheet className="h-5 w-5" />;
    default:
      return <File className="h-5 w-5" />;
  }
};
