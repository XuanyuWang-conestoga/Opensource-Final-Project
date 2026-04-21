import { Request, Response } from 'express';
import forumController from '../controllers/forum';

const handleError = (res: Response, error: any) => {
  const msg = error.message;
  if (msg.includes('BAD_REQUEST')) return res.status(400).json({ message: msg.replace('BAD_REQUEST: ', '') });
  if (msg.includes('NOT_FOUND')) return res.status(404).json({ message: msg.replace('NOT_FOUND: ', '') });
  if (msg.includes('FORBIDDEN')) return res.status(403).json({ message: msg.replace('FORBIDDEN: ', '') });
  
  console.error(`[Server Error]: ${msg}`);
  return res.status(500).json({ message: 'Internal Server Error' });
};

// ================= Posts Handlers =================

const createPost = async (req: Request | any, res: Response) => {
  try {
    const { title, content } = req.body;
    const author = req.user.name;
    const post = await forumController.createPost(title, content, author);
    res.status(201).json(post);
  } catch (error) {
    handleError(res, error);
  }
};

const getAllPosts = async (req: Request, res: Response) => {
  try {
    const posts = await forumController.getAllPosts();
    res.status(200).json(posts);
  } catch (error) {
    handleError(res, error);
  }
};

const getPostById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const post = await forumController.getPostById(id);
    res.status(200).json(post);
  } catch (error) {
    handleError(res, error);
  }
};

const updatePost = async (req: Request | any, res: Response) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userName = req.user.name;
    const role = req.user.role;

    const updatedPost = await forumController.updatePost(id, title, content, userName, role);
    res.status(200).json(updatedPost);
  } catch (error) {
    handleError(res, error);
  }
};

const deletePost = async (req: Request | any, res: Response) => {
  try {
    const { id } = req.params;
    const userName = req.user.name;
    const role = req.user.role;

    await forumController.deletePost(id, userName, role);
    res.status(204).send();
  } catch (error) {
    handleError(res, error);
  }
};

const likePost = async (req: Request | any, res: Response) => {
  try {
    const { id } = req.params;
    const userName = req.user.name;

    const post = await forumController.likePost(id, userName);
    res.status(200).json(post);
  } catch (error) {
    handleError(res, error);
  }
};

// ================= Comments Handlers =================

const createComment = async (req: Request | any, res: Response) => {
  try {
    const { postId, content } = req.body;
    const author = req.user.name;

    const comment = await forumController.createComment(postId, content, author);
    res.status(201).json(comment);
  } catch (error) {
    handleError(res, error);
  }
};

const getCommentsByPost = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const comments = await forumController.getCommentsByPost(postId);
    res.status(200).json(comments);
  } catch (error) {
    handleError(res, error);
  }
};

const updateComment = async (req: Request | any, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userName = req.user.name;
    const role = req.user.role;

    const updatedComment = await forumController.updateComment(id, content, userName, role);
    res.status(200).json(updatedComment);
  } catch (error) {
    handleError(res, error);
  }
};

const deleteComment = async (req: Request | any, res: Response) => {
  try {
    const { id } = req.params;
    const userName = req.user.name;
    const role = req.user.role;

    await forumController.deleteComment(id, userName, role);
    res.status(204).send();
  } catch (error) {
    handleError(res, error);
  }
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