import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ForumController } from './forum.controller';
import { ForumService } from './forum.service';
import { Thread, ThreadSchema } from './schemas/thread.schema';
import { Comment, CommentSchema } from './schemas/comment.schema';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Thread.name, schema: ThreadSchema },
      { name: Comment.name, schema: CommentSchema },
    ]),
    AuthModule,
    UsersModule,
    NotificationsModule,
  ],
  controllers: [ForumController],
  providers: [ForumService],
})
export class ForumModule {}
