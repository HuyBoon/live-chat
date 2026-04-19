import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Thread, ThreadDocument } from './schemas/thread.schema';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/schemas/notification.schema';

@Injectable()
export class ForumService {
  constructor(
    @InjectModel(Thread.name) private threadModel: Model<ThreadDocument>,
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    private notificationsService: NotificationsService,
  ) {}

  async createThread(authorId: string, title: string, content: string, category: string = 'General', tags?: string[]) {
    const thread = new this.threadModel({
      author: new Types.ObjectId(authorId),
      title,
      content,
      category,
      tags: tags || [],
    });
    return (await thread.save()).populate('author', 'username');
  }

  async getThreads(category?: string, limit: number = 20, skip: number = 0) {
    const filter = category ? { category } : {};
    return this.threadModel
      .find(filter)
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
    const savedComment = await comment.save();
    const populated = await savedComment.populate('author', 'username');
    
    // Notify thread author
    const thread = await this.threadModel.findById(threadId);
    if (thread && thread.author.toString() !== authorId) {
      await this.notificationsService.create({
        recipient: thread.author.toString(),
        sender: authorId,
        type: NotificationType.COMMENT,
        title: 'New Comment',
        message: `${(populated.author as any).username} replied to your thread: "${thread.title}"`,
        linkData: { type: 'forum', id: threadId },
      });
    }

    return populated;
  }

  async getCommentsForThread(threadId: string) {
    return this.commentModel
      .find({ threadId: new Types.ObjectId(threadId) })
      .sort({ createdAt: 1 })
      .populate('author', 'username')
      .exec();
  }

  async upvoteThread(threadId: string, voterId: string) {
    const thread = await this.threadModel.findByIdAndUpdate(threadId, { $inc: { upvotes: 1 } }, { returnDocument: 'after' }).exec();
    
    if (thread && thread.author.toString() !== voterId) {
      await this.notificationsService.create({
        recipient: thread.author.toString(),
        sender: voterId,
        type: NotificationType.UPVOTE,
        title: 'Thread Upvoted',
        message: `Someone upvoted your thread: "${thread.title}"`,
        linkData: { type: 'forum', id: threadId },
      });
    }
    
    return thread;
  }

  async updateThread(threadId: string, authorId: string, isAdmin: boolean, update: Partial<Thread>) {
    const thread = await this.threadModel.findById(threadId);
    if (!thread) throw new NotFoundException('Thread not found');
    
    if (thread.author.toString() !== authorId && !isAdmin) {
      throw new Error('Unauthorized');
    }

    return this.threadModel.findByIdAndUpdate(threadId, update, { new: true }).exec();
  }

  async deleteThread(threadId: string, authorId: string, isAdmin: boolean) {
    const thread = await this.threadModel.findById(threadId);
    if (!thread) throw new NotFoundException('Thread not found');
    
    if (thread.author.toString() !== authorId && !isAdmin) {
      throw new Error('Unauthorized');
    }

    await this.commentModel.deleteMany({ threadId: new Types.ObjectId(threadId) });
    return this.threadModel.findByIdAndDelete(threadId).exec();
  }

  async deleteComment(commentId: string, authorId: string, isAdmin: boolean) {
    const comment = await this.commentModel.findById(commentId);
    if (!comment) throw new NotFoundException('Comment not found');
    
    if (comment.author.toString() !== authorId && !isAdmin) {
      throw new Error('Unauthorized');
    }

    return this.commentModel.findByIdAndDelete(commentId).exec();
  }
}
