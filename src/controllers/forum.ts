import { PostQueries } from '../infrastructure/mongodb/queries/post';
import { CommentQueries } from '../infrastructure/mongodb/queries/comment';

// Posts Logic:

// Creates a new forum post
const createPost = async (title: string, content: string, author: string) => {
  // Business Rule: A post must have both a title and content
  if (!title || !content) {
    throw new Error('BAD_REQUEST: Title and content both are needed');
  }
  return await PostQueries.createPost({ title, content, author });
};

// Retrieves all forum posts
const getAllPosts = async () => {
  return await PostQueries.getAllPosts();
};

// Retrieves a specific post by its ID
const getPostById = async (id: string) => {
  const post = await PostQueries.getPostById(id);
  if (!post) throw new Error('NOT_FOUND: Post not found');
  return post;
};

// Updates an existing post
const updatePost = async (id: string, title: string, content: string, userName: string, role: string) => {
  const post = await PostQueries.getPostById(id);
  if (!post) throw new Error('NOT_FOUND: Post not found');

  // Core Business Rule (Authorization): Only the original author or a superuser can edit the post
  if (post.author !== userName && role !== 'superuser') {
    throw new Error('FORBIDDEN: Not authorized to edit this post');
  }

  return await PostQueries.updatePost(id, { 
    title: title || post.title, 
    content: content || post.content 
  });
};

// Deletes a post
const deletePost = async (id: string, userName: string, role: string) => {
  const post = await PostQueries.getPostById(id);
  if (!post) throw new Error('NOT_FOUND: Post not found');

  // Core Business Rule (Authorization): Only the original author or a superuser can delete the post
  if (post.author !== userName && role !== 'superuser') {
    throw new Error('FORBIDDEN: Not authorized to delete this post');
  }

  await PostQueries.deletePost(id);
  return true;
};

// Toggles a like on a post for a specific user
const likePost = async (id: string, userName: string) => {
  const post = await PostQueries.likePost(id, userName);
  if (!post) throw new Error('NOT_FOUND: Post not found');
  return post;
};

// Comments Logic:

// Creates a comment on a specific post
const createComment = async (postId: string, content: string, author: string) => {
  if (!postId || !content) {
    throw new Error('BAD_REQUEST: Post ID and content are required');
  }

  // Business Rule (Relational Integrity): Ensure the parent post exists before commenting
  const post = await PostQueries.getPostById(postId);
  if (!post) throw new Error('NOT_FOUND: Post not found');

  return await CommentQueries.createComment({ postId, content, author });
};

// Retrieves all comments associated with a specific post
const getCommentsByPost = async (postId: string) => {
  // Business Rule: Ensure the post exists before attempting to fetch its comments
  const post = await PostQueries.getPostById(postId);
  if (!post) throw new Error('NOT_FOUND: Post not found');

  return await CommentQueries.getCommentsByPostId(postId);
};

// Updates a specific comment
const updateComment = async (id: string, content: string, userName: string, role: string) => {
  const comment = await CommentQueries.getCommentById(id);
  if (!comment) throw new Error('NOT_FOUND: Comment not found');

  // Core Business Rule (Authorization): Only the comment author or a superuser can edit
  if (comment.author !== userName && role !== 'superuser') {
    throw new Error('FORBIDDEN: You are not authorized to edit this comment');
  }

  return await CommentQueries.updateComment(id, { content });
};

// Deletes a specific comment
const deleteComment = async (id: string, userName: string, role: string) => {
  const comment = await CommentQueries.getCommentById(id);
  if (!comment) throw new Error('NOT_FOUND: Comment not found');

  // Core Business Rule (Authorization): Only the comment author or a superuser can delete
  if (comment.author !== userName && role !== 'superuser') {
    throw new Error('FORBIDDEN: Not authorized to delete this comment');
  }

  await CommentQueries.deleteComment(id);
  return true;
};

// Export all business logic functions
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