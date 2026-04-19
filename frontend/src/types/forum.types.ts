import type { User } from './auth.types';

export interface Thread {
  _id: string;
  title: string;
  content: string;
  author: User;
  upvotes: number;
  category: string;
  tags: string[];
  createdAt: string;
}

export interface Comment {
  _id: string;
  threadId: string;
  content: string;
  author: User;
  upvotes: number;
  createdAt: string;
}
