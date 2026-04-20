// Simple mock data structure for users
export interface IUser {
  _id: string;
  userName: string;
  userPassword: string;
  role: 'user' | 'superuser';
  createdAt: Date;
}