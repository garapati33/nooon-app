"use client";

import { Message, useChat, User } from "@/features/chat/hooks/useChat";
import { Button } from "@/components/ui/button";
import { ArrowDown, X, Paperclip, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useRef, useState } from "react";
import {
  getChatMessages,
  getUserById,
  sendMessage,
} from "@/actions/campaign/hotelCampaignActions";
import { Hotel } from "@/utils/db/db";
import ChatMessage from "./ChatMessage";
import { groupMessagesByDate, formatDateHeader } from "@/utils/FormatDate";
import { EditAlert, DeleteAlert } from "./MessageActions";
import { toast } from "sonner";
import { BUCKET_NAME } from "@/utils/supabase/storage/constants";
const ACCEPTED_FILE_TYPES = {
  "image/png": true,
  "image/jpeg": true,
  "image/jpg": true,
  "application/pdf": true,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    true, // docx
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": true, // xlsx
} as const;

type AcceptedFileTypes = keyof typeof ACCEPTED_FILE_TYPES;

type FilePreview = {
  file: File;
  preview: string;
};

export function ChatPopup({
  hotel,
  chatId,
  influencerId,
  campaign,
  influencerEmail,
}: {
  hotel: Hotel;
  chatId: string;
  influencerId: string;
  campaign: any;
  influencerEmail?: string;
}) {
  const {
    isOpen,
    targetUserId,
    closeChat,
    messages,
    addMessage,
    optimisticIds,
    setOptimisticIds,
    optimisticUpdateMessage,
    optimisticDeleteMessage,
    setMessages,
    markAsRead,
    markAsUnread,
  } = useChat();
  const messageRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const scrollRef = useRef() as React.MutableRefObject<HTMLDivElement>;
  const [userScrolled, setUserScrolled] = useState(false);
  const [notification, setNotification] = useState(0);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (scrollContainer && !userScrolled) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    }
  }, [messages, userScrolled]);

  const handleOnScroll = () => {
    const scrollContainer = scrollRef.current;
    if (scrollContainer) {
      const isScroll =
        scrollContainer.scrollTop <
        scrollContainer.scrollHeight - scrollContainer.clientHeight - 10;
      setUserScrolled(isScroll);
      if (
        scrollContainer.scrollTop ===
        scrollContainer.scrollHeight - scrollContainer.clientHeight
      ) {
      }
    }
  };

  const scrollDown = () => {
    setNotification(0);
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  };

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setCurrentUser(user as unknown as User);
    };
    getUser();
  }, [supabase]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    const file = files[0];
    if (file.type.startsWith("image/")) {
      setFilePreview({
        file,
        preview: URL.createObjectURL(file),
      });
    } else {
      setFilePreview({
        file,
        preview: file.name,
      });
    }
    toast.success("File uploaded", {
      position: "bottom-left",
    });
    e.target.value = "";
  };

  const handleSendMessage = async (content: string) => {
    if (!content && !filePreview) return;

    let fileData;
    if (filePreview) {
      setIsUploading(true);
      try {
        const file = filePreview.file;
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${chatId}/${fileName}`;

        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (error) {
          toast.error("Failed to upload file");
          throw error;
        }
        fileData = {
          fileUrl: filePath,
          fileType: file.type,
          fileName: file.name,
        };
      } catch (error) {
        console.error("Error uploading file:", error);
        toast.error("Failed to upload file");
        return;
      } finally {
        setIsUploading(false);
        setFilePreview(null);
      }
    }

    const tempId = `temp-${currentUser?.id}-${Date.now()}-${crypto.randomUUID()}`;

    const optimisticMessage = {
      id: tempId,
      content,
      createdAt: new Date(),
      is_edited: false,
      senderId: currentUser?.id as string,
      chatId: chatId,
      sender: {
        name: currentUser?.name as string,
        id: currentUser?.id as string,
        avatarUrl: currentUser?.avatarUrl as string,
      },
      fileUrl: fileData?.fileUrl,
      fileType: fileData?.fileType,
      fileName: fileData?.fileName,
    };

    setOptimisticIds(optimisticMessage.id);

    try {
      await sendMessage({
        hotelId: hotel.id,
        chatId,
        content: fileData ? "Sent an attachment" : content,
        fileUrl: fileData?.fileUrl,
        fileName: fileData?.fileName,
        fileType: fileData?.fileType,
        campaignName: campaign.name,
      });
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const fetchMessages = async () => {
      setIsLoading(true);
      try {
        const [fetchedMessages] = await getChatMessages({
          chatId,
          hotelId: hotel.id,
          currentPage: 1,
        });
        if (fetchedMessages) {
          setMessages(fetchedMessages.reverse() || []);

          setTimeout(() => {
            if (scrollRef.current) {
              scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
              setUserScrolled(false);
            }
          }, 100);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (isOpen && chatId) {
      fetchMessages();
      markAsRead();
    } else {
      setMessages([]);
    }
  }, [isOpen, chatId, hotel.id, markAsRead, setMessages]);

  useEffect(() => {
    const channel = supabase
      .channel(`chat-${chatId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "Message",
        },
        async (payload) => {
          if (!optimisticIds.includes(payload.new.id)) {
            const sender = await getUserById(payload.new.senderId);
            const newMessage = {
              ...payload.new,
              sender,
            };
            if (payload.new.chatId === chatId) {
              optimisticDeleteMessage(payload.new.id);
              addMessage(newMessage as Message);
            }
            if (!isOpen && newMessage.sender?.id !== currentUser?.id) {
              markAsUnread();
            }
          }
          const scrollContainer = scrollRef.current;
          if (
            scrollContainer &&
            scrollContainer.scrollTop <
              scrollContainer.scrollHeight - scrollContainer.clientHeight - 10
          ) {
            setNotification((current) => current + 1);
          }
          if (
            scrollContainer &&
            scrollContainer.scrollTop != null &&
            scrollContainer.scrollTop ===
              scrollContainer.scrollHeight - scrollContainer.clientHeight
          ) {
            setNotification(0);
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "Message",
        },
        async (payload) => {
          optimisticUpdateMessage(payload.new as Message);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "Message",
        },
        async (payload) => {
          optimisticDeleteMessage(payload.old.id);
        },
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [
    messages,
    userScrolled,
    markAsRead,
    addMessage,
    chatId,
    optimisticIds,
    optimisticDeleteMessage,
    optimisticUpdateMessage,
    isOpen,
    markAsUnread,
    currentUser?.id,
    supabase,
  ]);

  if (!isOpen) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="flex h-[500px] w-[420px] flex-col rounded-lg border bg-white shadow-lg">
        <div className="flex items-center justify-between border-b p-4">
          <div className="flex flex-col">
            <span className="font-medium">{campaign.name}</span>
            <span className="text-xs text-muted-foreground">
              {new Date(campaign.booking_window_from).toLocaleDateString(
                undefined,
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                },
              )}{" "}
              -{" "}
              {new Date(campaign.booking_window_to).toLocaleDateString(
                undefined,
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                },
              )}
            </span>
          </div>
          <Button variant="ghost" size="icon" onClick={closeChat}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div
          className="flex-1 space-y-4 overflow-y-auto p-4"
          ref={scrollRef}
          onScroll={handleOnScroll}
        >
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
                <p className="text-sm text-gray-500">Loading messages...</p>
              </div>
            </div>
          ) : (
            Object.entries(groupMessagesByDate(messages)).map(
              ([date, dateMessages]) => (
                <div key={date}>
                  <div className="my-4 flex justify-center">
                    <span className="rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
                      {formatDateHeader(date)}
                    </span>
                  </div>
                  {dateMessages.map((message: Message) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      currentUser={currentUser as User}
                      influencerId={influencerId}
                      hotel={hotel}
                    />
                  ))}
                </div>
              ),
            )
          )}
        </div>
        <EditAlert hotelId={hotel.id} />
        <DeleteAlert hotelId={hotel.id} />
        <div className="border-t p-4">
          {filePreview && (
            <div className="mb-3">
              <div className="relative inline-block">
                {filePreview.file.type.startsWith("image/") ? (
                  <div className="relative inline-block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={filePreview.preview}
                      alt="preview"
                      className="max-h-32 rounded border"
                    />
                  </div>
                ) : (
                  <div className="rounded border bg-gray-50 p-2">
                    <span className="flex items-center gap-2 text-sm">
                      <Paperclip className="h-4 w-4" />
                      {filePreview.file.name}
                    </span>
                  </div>
                )}
                <button
                  onClick={() => setFilePreview(null)}
                  className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow hover:bg-gray-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
          {userScrolled && (
            <div className="absolute bottom-20 w-full">
              {notification ? (
                <div
                  className="mx-auto w-36 cursor-pointer rounded-md bg-primary p-1 text-center text-sm text-primary-foreground"
                  onClick={scrollDown}
                >
                  <span>{notification} new messages</span>
                </div>
              ) : (
                <div
                  className="mx-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-all hover:scale-110"
                  onClick={scrollDown}
                >
                  <ArrowDown />
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Input
              type="text"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isUploading) {
                  handleSendMessage(e.currentTarget.value);
                  e.currentTarget.value = "";
                }
              }}
              ref={messageRef}
              placeholder="Type a message..."
              disabled={isUploading}
            />
            <label
              className={`cursor-pointer ${isUploading ? "opacity-50" : ""}`}
            >
              <input
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept=".png,.jpg,.jpeg,.pdf,.docx,.xlsx"
                ref={fileInputRef}
                disabled={isUploading}
              />
              {isUploading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
              ) : (
                <Paperclip className="h-5 w-5 text-gray-500 hover:text-gray-700" />
              )}
            </label>
            <Button
              size="icon"
              onClick={() => {
                if (messageRef.current) {
                  handleSendMessage(messageRef.current.value);
                  messageRef.current.value = "";
                }
              }}
              disabled={isUploading}
              className="bg-transparent hover:bg-transparent hover:opacity-70"
            >
              <Send className="h-5 w-5 text-gray-500 hover:text-gray-700" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
