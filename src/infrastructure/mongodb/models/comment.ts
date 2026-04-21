export interface IComment {
  _id: string;
  postId: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}