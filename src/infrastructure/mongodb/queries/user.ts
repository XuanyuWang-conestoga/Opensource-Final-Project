import { IUser, users, generateUserId } from '../mockDb';

export class UserQueries {
  static async createUser(userData: { userName: string; userPassword: string; role?: 'user' | 'superuser' }): Promise<IUser> {
    const newUser: IUser = {
      _id: generateUserId(),
      userName: userData.userName,
      userPassword: userData.userPassword,
      role: userData.role || 'user',
      createdAt: new Date()
    };
    users.push(newUser);
    return newUser;
  }

  static async findUserByUsername(userName: string): Promise<IUser | null> {
    return users.find(user => user.userName === userName) || null;
  }

  static async findAllUsers(): Promise<IUser[]> {
    return [...users];
  }
}