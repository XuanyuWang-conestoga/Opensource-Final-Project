// Simple mock data structure for comments
export interface IComment {
  _id: string;
  postId: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}