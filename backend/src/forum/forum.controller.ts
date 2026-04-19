import { Controller, Get, Post, Body, Param, UseGuards, Request, Query, Patch, Delete } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ForumService } from './forum.service';

@Controller('forum')
@UseGuards(AuthGuard('jwt'))
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @Get('threads')
  async getThreads(
    @Query('category') category?: string,
    @Query('limit') limit?: number, 
    @Query('skip') skip?: number
  ) {
    return this.forumService.getThreads(category, limit ? Number(limit) : 20, skip ? Number(skip) : 0);
  }

  @Post('threads')
  async createThread(
    @Request() req: any,
    @Body() body: { title: string; content: string; category?: string; tags?: string[] }
  ) {
    return this.forumService.createThread(
      req.user._id.toString(), 
      body.title, 
      body.content, 
      body.category, 
      body.tags
    );
  }

  @Get('threads/:id')
  async getThread(@Param('id') threadId: string) {
    return this.forumService.getThreadById(threadId);
  }

  @Get('threads/:id/comments')
  async getComments(@Param('id') threadId: string) {
    return this.forumService.getCommentsForThread(threadId);
  }

  @Post('threads/:id/comments')
  async createComment(
    @Request() req: any,
    @Param('id') threadId: string,
    @Body() body: { content: string }
  ) {
    return this.forumService.createComment(threadId, req.user._id.toString(), body.content);
  }

  @Patch('threads/:id')
  async updateThread(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: any
  ) {
    const isAdmin = req.user.role === 'admin';
    return this.forumService.updateThread(id, req.user._id.toString(), isAdmin, body);
  }

  @Delete('threads/:id')
  async deleteThread(
    @Request() req: any,
    @Param('id') id: string
  ) {
    const isAdmin = req.user.role === 'admin';
    return this.forumService.deleteThread(id, req.user._id.toString(), isAdmin);
  }

  @Delete('comments/:id')
  async deleteComment(
    @Request() req: any,
    @Param('id') id: string
  ) {
    const isAdmin = req.user.role === 'admin';
    return this.forumService.deleteComment(id, req.user._id.toString(), isAdmin);
  }

  @Post('threads/:id/upvote')
  async upvote(@Param('id') id: string, @Request() req) {
    return this.forumService.upvoteThread(id, req.user._id.toString());
  }
}
