import { users, posts, comments } from '../mockDb';

export class AdminQueries {
  static async getSiteStatistics() {
    const totalUsers = users.length;
    const totalPosts = posts.length;
    const totalComments = comments.length;
    
    const totalLikes = posts.reduce((sum:any, post:any) => sum + post.likeCount, 0);

    return {
      totalUsers,
      totalPosts,
      totalComments,
      totalLikes
    };
  }
}