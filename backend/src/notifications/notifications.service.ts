import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Notification, NotificationDocument, NotificationType } from './schemas/notification.schema';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
    private eventEmitter: EventEmitter2,
  ) {}

  async create(data: {
    recipient: string;
    sender: string;
    type: NotificationType;
    title: string;
    message: string;
    linkData?: { type: string; id: string };
  }) {
    const notification = new this.notificationModel({
      recipient: new Types.ObjectId(data.recipient),
      sender: new Types.ObjectId(data.sender),
      type: data.type,
      title: data.title,
      message: data.message,
      linkData: data.linkData,
    });

    const saved = await notification.save();
    const populated = await saved.populate('sender', 'username avatar');

    // Emit event for real-time delivery via WebSocket
    this.eventEmitter.emit('notification.created', populated);

    return populated;
  }

  async findForUser(userId: string, limit = 20) {
    return this.notificationModel
      .find({ recipient: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('sender', 'username avatar')
      .exec();
  }

  async markAsRead(notificationId: string, userId: string) {
    return this.notificationModel.findOneAndUpdate(
      { _id: new Types.ObjectId(notificationId), recipient: new Types.ObjectId(userId) },
      { isRead: true },
      { returnDocument: 'after' },
    );
  }

  async markAllRead(userId: string) {
    const result = await this.notificationModel.updateMany(
      { recipient: new Types.ObjectId(userId), isRead: false },
      { isRead: true },
    );
    this.eventEmitter.emit('notification.allRead', { userId });
    return result;
  }
}
