import { Controller, Get, Query, UseGuards, Request, Patch, Body, Post, UseInterceptors, UploadedFile, Param, NotFoundException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { join } from 'path';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async searchUsers(@Query('q') q: string) {
    const query = q || '';
    const users = await this.usersService.searchUsers(query);
    return users;
  }

  @Get('me')
  async getMe(@Request() req: any) {
    return this.usersService.findById(req.user._id.toString());
  }

  @Get('profile/:id')
  async getPublicProfile(@Param('id') id: string) {
    const profile = await this.usersService.getPublicProfile(id);
    if (!profile) throw new NotFoundException('User not found');
    return profile;
  }

  @Patch('me')
  async updateProfile(
    @Request() req: any,
    @Body() body: { bio?: string; status?: string }
  ) {
    return this.usersService.updateProfile(req.user._id.toString(), body.bio || '', body.status || 'online');
  }

  @Post('me/avatar')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/avatars',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = file.originalname.split('.').pop();
        callback(null, `${uniqueSuffix}.${ext}`);
      }
    }),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  }))
  async uploadAvatar(@Request() req: any, @UploadedFile() file: any) {
    if (!file) throw new NotFoundException('No file provided');
    // Using simple static serving strategy. The file starts accessible under /uploads/...
    const avatarUrl = `/uploads/avatars/${file.filename}`;
    return this.usersService.updateAvatar(req.user._id.toString(), avatarUrl);
  }
}
