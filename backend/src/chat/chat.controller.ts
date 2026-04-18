import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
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
}
