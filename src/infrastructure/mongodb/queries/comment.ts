import { IComment } from '../models/comment';

export class CommentQueries {
  static async createComment(commentData: { postId: string; content: string; author: string }): Promise<IComment> {
    const Comment = require('../models/comment').default;
    const comment = new Comment(commentData);
    return await comment.save();
  }

  static async getCommentsByPostId(postId: string): Promise<IComment[]> {
    const Comment = require('../models/comment').default;
    return await Comment.find({ postId }).sort({ createdAt: 1 });
  }

  static async getCommentById(id: string): Promise<IComment | null> {
    const Comment = require('../models/comment').default;
    return await Comment.findById(id);
  }

  static async updateComment(id: string, updateData: Partial<IComment>): Promise<IComment | null> {
    const Comment = require('../models/comment').default;
    return await Comment.findByIdAndUpdate(id, { ...updateData, updatedAt: new Date() }, { new: true });
  }

  static async deleteComment(id: string): Promise<IComment | null> {
    const Comment = require('../models/comment').default;
    return await Comment.findByIdAndDelete(id);
  }
}