import { Controller, Get, Post, Body, Param, UseGuards, Request, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ChatService } from './chat.service';

@Controller('chat')
@UseGuards(AuthGuard('jwt'))
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('conversations')
  async getConversations(@Request() req: any) {
    // req.user has _id populated from the JwtStrategy's return user
    return this.chatService.getUserConversations(req.user._id);
  }

  @Post('conversations')
  async createConversation(
    @Request() req: any,
    @Body() body: { targetUserId: string; isGroup?: boolean; name?: string }
  ) {
    const participantIds = [req.user._id.toString(), body.targetUserId];
    return this.chatService.createConversation(participantIds, body.isGroup, body.name);
  }

  @Get('conversations/:id/messages')
  async getMessages(@Param('id') conversationId: string) {
    return this.chatService.getMessages(conversationId);
  }

  @Post('conversations/:id/attachments')
  @UseInterceptors(FilesInterceptor('files', 5, {
    storage: diskStorage({
      destination: './uploads/chat',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = file.originalname.split('.').pop();
        callback(null, `${uniqueSuffix}.${ext}`);
      }
    }),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per file
  }))
  async uploadAttachments(
    @Param('id') conversationId: string,
    @UploadedFiles() files: any[]
  ) {
    if (!files || files.length === 0) return [];
    
    return files.map(file => ({
      url: `/uploads/chat/${file.filename}`,
      fileType: file.mimetype.startsWith('image/') ? 'image' : 'file',
      name: file.originalname,
      size: file.size
    }));
  }
}
