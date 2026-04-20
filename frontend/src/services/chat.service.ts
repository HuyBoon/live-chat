import api from '../lib/axios';
import type { Conversation, Message } from '../types/chat.types';

class ChatService {
  async getConversations(): Promise<Conversation[]> {
    const response = await api.get<Conversation[]>('/chat/conversations');
    return response.data;
  }

  async createConversation(targetUserId: string): Promise<Conversation> {
    const response = await api.post<Conversation>('/chat/conversations', { targetUserId });
    return response.data;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    const response = await api.get<Message[]>(`/chat/conversations/${conversationId}/messages`);
    return response.data;
  }

  async uploadAttachments(conversationId: string, files: File[]): Promise<any[]> {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    const response = await api.post(`/chat/conversations/${conversationId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
}

export const chatService = new ChatService();
