import { IUser } from '../models/user';

export class UserQueries {
  static async createUser(userData: { userName: string; userPassword: string; role?: 'user' | 'superuser' }): Promise<IUser> {
    const User = require('../models/user').default;
    const user = new User(userData);
    return await user.save();
  }

  static async findUserByUsername(userName: string): Promise<IUser | null> {
    const User = require('../models/user').default;
    return await User.findOne({ userName });
  }

  static async findAllUsers(): Promise<IUser[]> {
    const User = require('../models/user').default;
    return await User.find({});
  }
}