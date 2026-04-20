import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  senderId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Conversation', required: true })
  conversationId: Types.ObjectId;

  @Prop({ required: true })
  content: string;

  @Prop({
    type: [{
      url: String,
      fileType: { type: String, enum: ['image', 'file'] },
      name: String,
      size: Number
    }],
    default: []
  })
  attachments: { url: string; fileType: 'image' | 'file'; name: string; size: number }[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  seenBy: Types.ObjectId[];
}

export const MessageSchema = SchemaFactory.createForClass(Message);
