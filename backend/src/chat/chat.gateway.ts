import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { UsersService } from '../users/users.service';
import { WsJwtGuard } from '../common/guards/ws-jwt.guard';
import { OnEvent } from '@nestjs/event-emitter';
import type { NotificationDocument } from '../notifications/schemas/notification.schema';

@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private chatService: ChatService,
    private usersService: UsersService,
  ) {}

  async handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  async handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    if (client.data.user) {
      const userId = client.data.user.sub;
      await this.usersService.setPresence(userId, false);
      this.server.emit('user_offline', { userId });
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('authenticate')
  async handleAuthenticate(@ConnectedSocket() client: Socket) {
    const userId = client.data.user.sub;
    await this.usersService.setPresence(userId, true);
    
    client.join(`user_${userId}`);
    this.server.emit('user_online', { userId });
    
    return { status: 'authenticated' };
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const userId = client.data.user.sub;
    client.join(data.conversationId);
    
    // Clear unread count persistently
    await this.chatService.clearUnreadCount(data.conversationId, userId);
    
    return { status: 'joined', conversationId: data.conversationId };
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('leave_room')
  async handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    client.leave(data.conversationId);
    return { status: 'left', conversationId: data.conversationId };
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; content: string },
  ) {
    const userId = client.data.user.sub;
    const message = await this.chatService.saveMessage(userId, data.conversationId, data.content);
    
    this.server.to(data.conversationId).emit('receive_message', message);
    
    return message;
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; isTyping: boolean },
  ) {
    const userId = client.data.user.sub;
    client.to(data.conversationId).emit('typing', {
      userId,
      conversationId: data.conversationId,
      isTyping: data.isTyping,
    });
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('message_seen')
  async handleMessageSeen(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageId: string; conversationId: string },
  ) {
    const userId = client.data.user.sub;
    await this.chatService.markMessageSeen(data.messageId, userId);
    
    // Broadcast to the conversation that this message was seen by this user
    this.server.to(data.conversationId).emit('message_seen_update', {
      messageId: data.messageId,
      userId,
      conversationId: data.conversationId,
    });
  }

  @OnEvent('notification.created')
  handleNotificationCreated(payload: NotificationDocument) {
    this.server.to(`user_${payload.recipient.toString()}`).emit('notification', payload);
  }

  @OnEvent('notification.allRead')
  async handleAllRead(payload: { userId: string }) {
    await this.chatService.clearAllUserUnreadCounts(payload.userId);
    this.server.to(`user_${payload.userId}`).emit('all_notifications_read');
  }
}
