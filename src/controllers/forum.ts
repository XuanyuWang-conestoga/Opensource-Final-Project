import { Request, Response } from 'express';
import { PostQueries } from '../infrastructure/mongodb/queries/post';
import { CommentQueries } from '../infrastructure/mongodb/queries/comment';

const createPost = async (req: Request | any, res: Response) => {
  const { title, content } = req.body;
  const author = req.user.name;

  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content both are needed' });
  }

  const post = await PostQueries.createPost({ title, content, author });
  res.status(201).json(post);
};

const getAllPosts = async (req: Request | any, res: Response) => {
  const posts = await PostQueries.getAllPosts();
  res.status(200).json(posts);
};

const getPostById = async (req: Request | any, res: Response) => {
  const { id } = req.params;
  const post = await PostQueries.getPostById(id);

  if (!post) return res.status(404).json({ message: 'Post not found' });

  res.status(200).json(post);
};

const updatePost = async (req: Request | any, res: Response) => {
  const { id } = req.params;
  const { title, content } = req.body;
  const userName = req.user.name;
  const role = req.user.role;

  const post = await PostQueries.getPostById(id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  if (post.author !== userName && role !== 'superuser') {
    return res.status(403).json({ message: 'Not authorized to edit this post' });
  }

  const updatedPost = await PostQueries.updatePost(id, { 
    title: title || post.title, 
    content: content || post.content 
  });
  res.status(200).json(updatedPost);
};

const deletePost = async (req: Request | any, res: Response) => {
  const { id } = req.params;
  const userName = req.user.name;
  const role = req.user.role;

  const post = await PostQueries.getPostById(id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  if (post.author !== userName && role !== 'superuser') {
    return res.status(403).json({ message: 'Not authorized to delete this post' });
  }

  await PostQueries.deletePost(id);
  res.status(204).send();
};

const createComment = async (req: Request | any, res: Response) => {
  const { postId, content } = req.body;
  const author = req.user.name;

  if (!postId || !content) {
    return res.status(400).json({ message: 'Post ID and content are required' });
  }

  const post = await PostQueries.getPostById(postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const comment = await CommentQueries.createComment({ postId, content, author });
  res.status(201).json(comment);
};

const getCommentsByPost = async (req: Request | any, res: Response) => {
  const { postId } = req.params;
  
  const post = await PostQueries.getPostById(postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const comments = await CommentQueries.getCommentsByPostId(postId);
  res.status(200).json(comments);
};

const updateComment = async (req: Request | any, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;
  const userName = req.user.name;
  const role = req.user.role;

  const comment = await CommentQueries.getCommentById(id);
  if (!comment) return res.status(404).json({ message: 'Comment not found' });

  if (comment.author !== userName && role !== 'superuser') {
    return res.status(403).json({ message: 'You are not authorized to edit this comment' });
  }

  const updatedComment = await CommentQueries.updateComment(id, { content });
  res.status(200).json(updatedComment);
};

const deleteComment = async (req: Request | any, res: Response) => {
  const { id } = req.params;
  const userName = req.user.name;
  const role = req.user.role;

  const comment = await CommentQueries.getCommentById(id);
  if (!comment) return res.status(404).json({ message: 'Comment not found' });

  if (comment.author !== userName && role !== 'superuser') {
    return res.status(403).json({ message: 'Not authorized to delete this comment' });
  }

  await CommentQueries.deleteComment(id);
  res.status(204).send();
};

const likePost = async (req: Request | any, res: Response) => {
  const { id } = req.params;
  const userName = req.user.name;

  const post = await PostQueries.likePost(id, userName);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  res.status(200).json(post);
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