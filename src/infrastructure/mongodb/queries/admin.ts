// src/infrastructure/mongodb/queries/admin.ts
import { users, posts, comments } from '../mockDb';

export class AdminQueries {
  static async getSiteStatistics() {
    const totalUsers = users.length;
    const totalPosts = posts.length;
    const totalComments = comments.length;
    
    // 顺手加一个总点赞数，让统计数据看起来更丰满
    const totalLikes = posts.reduce((sum:any, post:any) => sum + post.likeCount, 0);

    return {
      totalUsers,
      totalPosts,
      totalComments,
      totalLikes
    };
  }
}