import { IComment, comments, generateCommentId } from '../mockDb';

export class CommentQueries {
  static async createComment(commentData: { postId: string; content: string; author: string }): Promise<IComment> {
    const newComment: IComment = {
      _id: generateCommentId(),
      postId: commentData.postId,
      content: commentData.content,
      author: commentData.author,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    comments.push(newComment);
    return newComment;
  }

  static async getCommentsByPostId(postId: string): Promise<IComment[]> {
    return comments.filter(comment => comment.postId === postId)
                   .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  static async getCommentById(id: string): Promise<IComment | null> {
    return comments.find(comment => comment._id === id) || null;
  }

  static async updateComment(id: string, updateData: Partial<IComment>): Promise<IComment | null> {
    const commentIndex = comments.findIndex(comment => comment._id === id);
    if (commentIndex === -1) return null;

    comments[commentIndex] = { ...comments[commentIndex], ...updateData, updatedAt: new Date() };
    return comments[commentIndex];
  }

  static async deleteComment(id: string): Promise<IComment | null> {
    const commentIndex = comments.findIndex(comment => comment._id === id);
    if (commentIndex === -1) return null;

    const deletedComment = comments[commentIndex];
    comments.splice(commentIndex, 1);
    return deletedComment;
  }
}