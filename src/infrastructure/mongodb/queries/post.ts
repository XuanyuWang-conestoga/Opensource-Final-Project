import { IPost } from '../models/post';

export class PostQueries {
  static async createPost(postData: { title: string; content: string; author: string }): Promise<IPost> {
    const Post = require('../models/post').default;
    const post = new Post(postData);
    return await post.save();
  }

  static async getAllPosts(): Promise<IPost[]> {
    const Post = require('../models/post').default;
    return await Post.find({}).sort({ createdAt: -1 });
  }

  static async getPostById(id: string): Promise<IPost | null> {
    const Post = require('../models/post').default;
    return await Post.findById(id);
  }

  static async updatePost(id: string, updateData: Partial<IPost>): Promise<IPost | null> {
    const Post = require('../models/post').default;
    return await Post.findByIdAndUpdate(id, { ...updateData, updatedAt: new Date() }, { new: true });
  }

  static async deletePost(id: string): Promise<IPost | null> {
    const Post = require('../models/post').default;
    return await Post.findByIdAndDelete(id);
  }


  static async likePost(postId: string, userName: string): Promise<IPost | null> {
    const Post = require('../models/post').default;
    const post = await Post.findById(postId);
    if (!post) return null;

    if (post.likedBy.includes(userName)) {
        post.likeCount -= 1;
        post.likedBy = post.likedBy.filter((user) => user !== userName);
    }
    else {
        post.likeCount += 1;
        post.likedBy.push(userName);
    }
    return await post.save();
  }
}