import type { User } from './auth.types';

export interface Message {
  _id: string;
  senderId: User | string;
  conversationId: string;
  content: string;
  seenBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  participants: User[];
  isGroup: boolean;
  name?: string;
  lastMessage?: Message;
  unreadCount?: number;
  updatedAt: string;
}
