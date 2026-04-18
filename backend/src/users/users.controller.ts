import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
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
}
