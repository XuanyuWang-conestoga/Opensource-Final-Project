// Simple mock data structure for posts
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