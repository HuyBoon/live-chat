import { Controller, Get, Post, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ForumService } from './forum.service';

@Controller('forum')
@UseGuards(AuthGuard('jwt'))
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @Get('threads')
  async getThreads(@Query('limit') limit?: number, @Query('skip') skip?: number) {
    return this.forumService.getThreads(limit ? Number(limit) : 20, skip ? Number(skip) : 0);
  }

  @Post('threads')
  async createThread(
    @Request() req: any,
    @Body() body: { title: string; content: string; tags?: string[] }
  ) {
    return this.forumService.createThread(req.user._id.toString(), body.title, body.content, body.tags);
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

  @Post('threads/:id/upvote')
  async upvote(@Param('id') id: string, @Request() req) {
    return this.forumService.upvoteThread(id, req.user.userId);
  }
}
