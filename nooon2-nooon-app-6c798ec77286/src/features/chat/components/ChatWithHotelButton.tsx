"use client";

import { Button } from "@/components/ui/button";
import { useChat } from "@/features/chat/hooks/useChat";
import { MessageCircle } from "lucide-react";

interface ChatWithHotelButtonProps {
  userId: string;
  hotelId: string;
  targetUserId: string;
  campaignId: string;
}

export function ChatWithHotelButton({
  userId,
  hotelId,
  targetUserId,
  campaignId,
}: ChatWithHotelButtonProps) {
  const { openChat, hasUnreadMessages } = useChat();
  return (
    <Button
      onClick={async () => {
        await openChat(userId, hotelId, targetUserId);
      }}
      variant="outline"
      className="gap-2"
    >
      <MessageCircle size={20} />
      Chat with Hotel
      {hasUnreadMessages && <div className="h-2 w-2 rounded-full bg-red-500" />}
    </Button>
  );
}
