import { NextFunction, Request, Response } from 'express';
import { PostQueries } from '../infrastructure/mongodb/queries/post';
import { CommentQueries } from '../infrastructure/mongodb/queries/comment';

const createPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, content } = req.body;
    const author = req.user.name;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content both are needed' });
    }

    const post = await PostQueries.createPost({ title, content, author });
    res.status(201).json(post);
  } catch (error) {
    console.log(`Error creating post: ${error.message}`);
    res.status(500).json({ message: `Error creating post: ${error.message}`});
  }
};

const getAllPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const posts = await PostQueries.getAllPosts();
    res.status(200).json(posts);
  } catch (error) {
    console.log(`Error retrieving posts: ${(error as Error).message}`);
    res.status(500).json({ message: `Error retrieving posts: ${(error as Error).message}` });
  }
};

const getPostById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const post = await PostQueries.getPostById(id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.status(200).json(post);
  } catch (error) {
    console.log(`Error retrieving post: ${(error as Error).message}`);
    res.status(500).json({ message: `Error retrieving post: ${(error as Error).message}` });
  }
};

const updatePost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userName = req.user.name;
    const role = req.user.role;

    const post = await PostQueries.getPostById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author !== userName && role !== 'superuser') {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    const updatedPost = await PostQueries.updatePost(id, { title: title || post.title, content: content || post.content });
    res.status(200).json(updatedPost);
  } catch (error) {
    console.log(`Error updating post: ${(error as Error).message}`);
    res.status(500).json({ message: `Error updating post: ${(error as Error).message}` });
  }
};

const deletePost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userName = req.user.name;
    const role = req.user.role;

    const post = await PostQueries.getPostById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author !== userName && role !== 'superuser') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await PostQueries.deletePost(id);
    res.status(204).send();
  } catch (error) {
    console.log(`Error deleting post: ${(error as Error).message}`);
    res.status(500).json({ message: `Error deleting post: ${(error as Error).message}` });
  }
};

const createComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { postId, content } = req.body;
    const author = req.user.name;

    if (!postId || !content) {
      return res.status(400).json({ message: 'Post ID and content are required' });
    }

    const post = await PostQueries.getPostById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = await CommentQueries.createComment({ postId, content, author });
    res.status(201).json(comment);
  } catch (error) {
    console.log(`Error creating comment: ${(error as Error).message}`);
    res.status(500).json({ message: `Error creating comment: ${(error as Error).message}` });
  }
};

const getCommentsByPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { postId } = req.params;
    
    const post = await PostQueries.getPostById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comments = await CommentQueries.getCommentsByPostId(postId);
    res.status(200).json(comments);
  } catch (error) {
    console.log(`Error retrieving comments: ${(error as Error).message}`);
    res.status(500).json({ message: `Error retrieving comments: ${(error as Error).message}` });
  }
};

const updateComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userName = req.user.name;
    const role = req.user.role;

    const comment = await CommentQueries.getCommentById(id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.author !== userName && role !== 'superuser') {
      return res.status(403).json({ message: 'You are not authorized to edit this comment' });
    }

    const updatedComment = await CommentQueries.updateComment(id, { content });
    res.status(200).json(updatedComment);
  } catch (error) {
    console.log(`Error updating comment: ${error.message}`);
    res.status(500).json({ message: `Error updating comment: ${error.message}` });
  }
};

const deleteComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userName = req.user.name;
    const role = req.user.role;

    const comment = await CommentQueries.getCommentById(id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.author !== userName && role !== 'superuser') {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await CommentQueries.deleteComment(id);
    res.status(204).send();
  } catch (error) {
    console.error(`Error deleting comment: ${error.message}`);
    res.status(500).json({ message: `Error deleting comment: ${(error as Error).message}` });
  }



  const likePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const userName = req.user.name;

        const post = await PostQueries.likePost(id, userName);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        res.status(200).json(post);
    }
    catch (error) {
        console.error(`Error liking post: ${error.message}`);
        res.status(500).json({ message: `Error liking post: ${error.message}` });
    }
  };
};

export default {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  createComment,
  getCommentsByPost,
  updateComment,
  deleteComment,
};