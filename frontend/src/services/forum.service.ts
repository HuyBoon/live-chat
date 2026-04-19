import api from '../lib/axios';
import type { Thread, Comment } from '../types/forum.types';

class ForumService {
  async getThreads(category?: string, limit: number = 20, skip: number = 0): Promise<Thread[]> {
    const params: any = { limit, skip };
    if (category && category !== 'All') params.category = category;
    const response = await api.get<Thread[]>('/forum/threads', { params });
    return response.data;
  }

  async getThreadById(threadId: string): Promise<Thread> {
    const response = await api.get<Thread>(`/forum/threads/${threadId}`);
    return response.data;
  }

  async createThread(title: string, content: string, category: string = 'General', tags?: string[]): Promise<Thread> {
    const response = await api.post<Thread>('/forum/threads', { title, content, category, tags });
    return response.data;
  }

  async updateThread(threadId: string, data: Partial<Thread>): Promise<Thread> {
    const response = await api.patch<Thread>(`/forum/threads/${threadId}`, data);
    return response.data;
  }

  async deleteThread(threadId: string): Promise<void> {
    await api.delete(`/forum/threads/${threadId}`);
  }

  async deleteComment(commentId: string): Promise<void> {
    await api.delete(`/forum/comments/${commentId}`);
  }

  async getComments(threadId: string): Promise<Comment[]> {
    const response = await api.get<Comment[]>(`/forum/threads/${threadId}/comments`);
    return response.data;
  }

  async createComment(threadId: string, content: string): Promise<Comment> {
    const response = await api.post<Comment>(`/forum/threads/${threadId}/comments`, { content });
    return response.data;
  }

  async upvoteThread(threadId: string): Promise<Thread> {
    const response = await api.post<Thread>(`/forum/threads/${threadId}/upvote`);
    return response.data;
  }
}

export const forumService = new ForumService();
