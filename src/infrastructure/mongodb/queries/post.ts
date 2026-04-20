import { IPost, posts, generatePostId } from '../mockDb';

export class PostQueries {
  static async createPost(postData: { title: string; content: string; author: string }): Promise<IPost> {
    const newPost: IPost = {
      _id: generatePostId(),
      title: postData.title,
      content: postData.content,
      author: postData.author,
      createdAt: new Date(),
      updatedAt: new Date(),
      likeCount: 0,
      likedBy: []
    };
    posts.push(newPost);
    return newPost;
  }

  static async getAllPosts(): Promise<IPost[]> {
    return [...posts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  static async getPostById(id: string): Promise<IPost | null> {
    return posts.find(post => post._id === id) || null;
  }

  static async updatePost(id: string, updateData: Partial<IPost>): Promise<IPost | null> {
    const postIndex = posts.findIndex(post => post._id === id);
    if (postIndex === -1) return null;

    posts[postIndex] = { ...posts[postIndex], ...updateData, updatedAt: new Date() };
    return posts[postIndex];
  }

  static async deletePost(id: string): Promise<IPost | null> {
    const postIndex = posts.findIndex(post => post._id === id);
    if (postIndex === -1) return null;

    const deletedPost = posts[postIndex];
    posts.splice(postIndex, 1);
    return deletedPost;
  }

  static async likePost(postId: string, userName: string): Promise<IPost | null> {
    const post = posts.find(p => p._id === postId);
    if (!post) return null;

    if (post.likedBy.includes(userName)) {
      post.likeCount -= 1;
      post.likedBy = post.likedBy.filter(user => user !== userName);
    } else {
      post.likeCount += 1;
      post.likedBy.push(userName);
    }
    return post;
  }
}