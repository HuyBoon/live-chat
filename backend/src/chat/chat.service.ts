import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Conversation, ConversationDocument } from './schemas/conversation.schema';
import { Message, MessageDocument } from './schemas/message.schema';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/schemas/notification.schema';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Conversation.name) private conversationModel: Model<ConversationDocument>,
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    private notificationsService: NotificationsService,
  ) {}

  async createConversation(participantIds: string[], isGroup: boolean = false, name?: string) {
    const objectIds = participantIds.map((id) => new Types.ObjectId(id));
    if (!isGroup) {
      const existing = await this.conversationModel.findOne({
        isGroup: false,
        participants: { $all: objectIds, $size: 2 },
      });
      if (existing) return existing;
    }
    const conv = new this.conversationModel({ participants: objectIds, isGroup, name });
    return conv.save();
  }

  async saveMessage(senderId: string, conversationId: string, content: string) {
    const msg = new this.messageModel({
      senderId: new Types.ObjectId(senderId),
      conversationId: new Types.ObjectId(conversationId),
      content,
      seenBy: [new Types.ObjectId(senderId)],
    });
    const savedMsg = await msg.save();
    const populated = await savedMsg.populate('senderId', 'username email avatar');

    // Update conversation lastMessage
    const conv = await this.conversationModel.findByIdAndUpdate(conversationId, {
      lastMessage: savedMsg._id,
    }, { returnDocument: 'after' });

    // Trigger notifications for participants
    if (conv) {
      const otherParticipants = conv.participants.filter(p => p.toString() !== senderId);
      for (const recipientId of otherParticipants) {
        await this.notificationsService.create({
          recipient: recipientId.toString(),
          sender: senderId,
          type: NotificationType.MESSAGE,
          title: `New Message from ${(populated.senderId as any).username}`,
          message: content.length > 50 ? `${content.substring(0, 47)}...` : content,
          linkData: { type: 'chat', id: conversationId },
        });
      }
    }

    return populated;
  }

  async getUserConversations(userId: string) {
    return this.conversationModel
      .find({ participants: new Types.ObjectId(userId) })
      .populate('participants', 'username isOnline lastSeen')
      .populate('lastMessage')
      .sort({ updatedAt: -1 })
      .exec();
  }

  async getMessages(conversationId: string, limit: number = 50) {
    return this.messageModel
      .find({ conversationId: new Types.ObjectId(conversationId) })
      .sort({ createdAt: 1 })
      .limit(limit)
      .populate('senderId', 'username')
      .exec();
  }

  async markMessageSeen(messageId: string, userId: string) {
    return this.messageModel.findByIdAndUpdate(
      messageId,
      { $addToSet: { seenBy: new Types.ObjectId(userId) } },
      { returnDocument: 'after' }
    ).exec();
  }
}
