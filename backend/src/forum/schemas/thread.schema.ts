import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ThreadDocument = Thread & Document;

@Schema({ timestamps: true })
export class Thread {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ default: 0 })
  upvotes: number;

  @Prop({ default: 'General' })
  category: string;

  @Prop({ type: [String], default: [] })
  tags: string[];
}

export const ThreadSchema = SchemaFactory.createForClass(Thread);
