import {
  getOrCreateChat,
  GetOrCreateChatType,
} from "@/actions/campaign/hotelCampaignActions";
import { create } from "zustand";

export type Message = {
  id: string;
  createdAt: Date;
  content: string;
  is_edited: boolean;
  senderId: string;
  chatId: string;
  sender: User;
  fileUrl: string | null;
  fileName: string | null;
  fileType: string | null;
};

export type User = {
  id: string;
  name: string;
  avatarUrl: string;
};

interface ChatState {
  // Chat UI state
  isOpen: boolean;
  targetUserId: string | null;
  currentChat: GetOrCreateChatType | null;
  openChat: (
    userId: string,
    hotelId: string,
    targetUserId: string,
  ) => Promise<void>;
  hasUnreadMessages: boolean;
  closeChat: () => void;
  setCurrentChat: (chat: GetOrCreateChatType | null) => void;

  // Messages state
  hasMore: boolean;
  page: number;
  messages: Message[];
  actionMessage: Message | undefined;
  optimisticIds: string[];

  // Message actions
  addMessage: (message: Message) => void;
  setActionMessage: (message: Message | undefined) => void;
  optimisticDeleteMessage: (messageId: string) => void;
  optimisticUpdateMessage: (message: Message) => void;
  setOptimisticIds: (id: string) => void;
  setMessages: (messages: Message[]) => void;

  // Add these actions
  markAsRead: () => void;
  markAsUnread: () => void;
}

export const useChat = create<ChatState>()((set) => ({
  // Chat UI initial state
  isOpen: false,
  targetUserId: null,
  currentChat: null,
  hasUnreadMessages: false,
  // Messages initial state
  hasMore: true,
  page: 1,
  messages: [],
  optimisticIds: [],
  actionMessage: undefined,

  // Chat UI actions
  openChat: async (
    influencerId: string,
    hotelId: string,
    targetUserId: string,
  ) => {
    set({ isOpen: true, targetUserId: targetUserId, hasUnreadMessages: false });
    try {
      const chat = await getOrCreateChat({
        targetUserId,
        hotelId,
      });
      if (chat) {
        set({ currentChat: chat[0] });
      }
    } catch (error) {
      console.error("Failed to create/get chat:", error);
      set({ isOpen: false, targetUserId: null, currentChat: null });
    }
  },
  closeChat: () =>
    set({
      isOpen: false,
      targetUserId: null,
      currentChat: null,
      messages: [],
      page: 1,
      optimisticIds: [],
      hasUnreadMessages: false,
    }),
  setCurrentChat: (chat) => set({ currentChat: chat }),

  // Message actions
  setMessages: (messages) =>
    set({
      messages: messages,
      page: 1,
    }),

  setOptimisticIds: (id) =>
    set((state) => ({
      optimisticIds: [...state.optimisticIds, id],
    })),

  addMessage: (newMessage) =>
    set((state) => ({
      messages: [...state.messages, newMessage],
      optimisticIds: [...state.optimisticIds, newMessage.id],
    })),

  setActionMessage: (message) => set(() => ({ actionMessage: message })),

  optimisticDeleteMessage: (messageId) =>
    set((state) => ({
      messages: state.messages.filter((message) => message.id !== messageId),
    })),

  optimisticUpdateMessage: (updateMessage) =>
    set((state) => ({
      messages: state.messages.map((message) =>
        message.id === updateMessage.id
          ? {
              ...message,
              content: updateMessage.content,
              is_edited: updateMessage.is_edited,
            }
          : message,
      ),
    })),
  markAsRead: () => set({ hasUnreadMessages: false }),
  markAsUnread: () => set({ hasUnreadMessages: true }),
}));
