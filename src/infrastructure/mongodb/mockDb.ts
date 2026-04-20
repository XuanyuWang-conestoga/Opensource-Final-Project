// Simple mock database using arrays
export interface IUser {
  _id: string;
  userName: string;
  userPassword: string;
  role: 'user' | 'superuser';
  createdAt: Date;
}

export interface IPost {
  _id: string;
  title: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
  likeCount: number;
  likedBy: string[];
}

export interface IComment {
  _id: string;
  postId: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}

// Mock database arrays
export const users: IUser[] = [];
export const posts: IPost[] = [];
export const comments: IComment[] = [];

// ID generators
let userIdCounter = 1;
let postIdCounter = 1;
let commentIdCounter = 1;

export const generateUserId = () => `user_${userIdCounter++}`;
export const generatePostId = () => `post_${postIdCounter++}`;
export const generateCommentId = () => `comment_${commentIdCounter++}`;