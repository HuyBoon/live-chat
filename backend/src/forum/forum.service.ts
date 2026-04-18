import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Thread, ThreadDocument } from './schemas/thread.schema';
import { Comment, CommentDocument } from './schemas/comment.schema';

@Injectable()
export class ForumService {
  constructor(
    @InjectModel(Thread.name) private threadModel: Model<ThreadDocument>,
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
  ) {}

  async createThread(authorId: string, title: string, content: string, tags?: string[]) {
    const thread = new this.threadModel({
      author: new Types.ObjectId(authorId),
      title,
      content,
      tags: tags || [],
    });
    return (await thread.save()).populate('author', 'username');
  }

  async getThreads(limit: number = 20, skip: number = 0) {
    return this.threadModel
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username')
      .exec();
  }

  async getThreadById(threadId: string) {
    const thread = await this.threadModel.findById(threadId).populate('author', 'username').exec();
    if (!thread) throw new NotFoundException('Thread not found');
    return thread;
  }

  async createComment(threadId: string, authorId: string, content: string) {
    const comment = new this.commentModel({
      threadId: new Types.ObjectId(threadId),
      author: new Types.ObjectId(authorId),
      content,
    });
    return (await comment.save()).populate('author', 'username');
  }

  async getCommentsForThread(threadId: string) {
    return this.commentModel
      .find({ threadId: new Types.ObjectId(threadId) })
      .sort({ createdAt: 1 })
      .populate('author', 'username')
      .exec();
  }

  async upvoteThread(threadId: string) {
    return this.threadModel.findByIdAndUpdate(threadId, { $inc: { upvotes: 1 } }, { returnDocument: 'after' }).exec();
  }
}
