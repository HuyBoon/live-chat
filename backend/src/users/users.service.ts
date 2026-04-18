import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(username: string, email: string, passwordHash: string): Promise<UserDocument> {
    const existingUser = await this.userModel.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      throw new ConflictException('Username or email already exists');
    }
    const createdUser = new this.userModel({ username, email, passwordHash });
    return createdUser.save();
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async setPresence(id: string, isOnline: boolean): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, {
      isOnline,
      lastSeen: new Date(),
    });
  }

  async searchUsers(query: string): Promise<UserDocument[]> {
    return this.userModel
      .find({ username: { $regex: query, $options: 'i' } })
      .select('-passwordHash')
      .limit(10)
      .exec();
  }

  async updateProfile(id: string, bio: string, statusMsg: string): Promise<UserDocument | null> {
    return this.userModel.findByIdAndUpdate(id, { bio, status: statusMsg }, { returnDocument: 'after' }).select('-passwordHash').exec();
  }

  async updateAvatar(id: string, avatarUrl: string): Promise<UserDocument | null> {
    return this.userModel.findByIdAndUpdate(id, { avatar: avatarUrl }, { returnDocument: 'after' }).select('-passwordHash').exec();
  }

  async getPublicProfile(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).select('-passwordHash -email').exec();
  }
}
