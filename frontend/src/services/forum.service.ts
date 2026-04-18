import api from '../lib/axios';
import type { Thread, Comment } from '../types/forum.types';

class ForumService {
  async getThreads(limit: number = 20, skip: number = 0): Promise<Thread[]> {
    const response = await api.get<Thread[]>('/forum/threads', { params: { limit, skip } });
    return response.data;
  }

  async getThreadById(threadId: string): Promise<Thread> {
    const response = await api.get<Thread>(`/forum/threads/${threadId}`);
    return response.data;
  }

  async createThread(title: string, content: string, tags?: string[]): Promise<Thread> {
    const response = await api.post<Thread>('/forum/threads', { title, content, tags });
    return response.data;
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
