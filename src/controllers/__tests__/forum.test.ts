import forumController from '../../controllers/forum';
import { PostQueries } from '../../infrastructure/mongodb/queries/post';
import { CommentQueries } from '../../infrastructure/mongodb/queries/comment';

jest.mock('../../infrastructure/mongodb/queries/post');
jest.mock('../../infrastructure/mongodb/queries/comment');

describe('Forum Controller (Pure Logic) - 100% Line Coverage', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  // ================= POSTS TESTS =================
  it('createPost - missing fields throws BAD_REQUEST', async () => {
    await expect(forumController.createPost('', 'content', 'author')).rejects.toThrow('BAD_REQUEST');
  });

  it('createPost - success', async () => {
    (PostQueries.createPost as jest.Mock).mockResolvedValue({ id: '1' });
    const result = await forumController.createPost('title', 'content', 'author');
    expect(result).toEqual({ id: '1' });
  });

  it('getAllPosts - success', async () => {
    (PostQueries.getAllPosts as jest.Mock).mockResolvedValue([]);
    const result = await forumController.getAllPosts();
    expect(result).toEqual([]);
  });

  it('getPostById - not found throws NOT_FOUND', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await expect(forumController.getPostById('1')).rejects.toThrow('NOT_FOUND');
  });

  it('getPostById - success', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ id: '1' });
    const result = await forumController.getPostById('1');
    expect(result).toEqual({ id: '1' });
  });

  it('updatePost - post not found throws NOT_FOUND', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await expect(forumController.updatePost('1', 'new', 'new', 'user', 'user')).rejects.toThrow('NOT_FOUND');
  });

  it('updatePost - unauthorized throws FORBIDDEN', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await expect(forumController.updatePost('1', 'new', 'new', 'hacker', 'user')).rejects.toThrow('FORBIDDEN');
  });

  it('updatePost - success (as author)', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'jimmy', title: 'old', content: 'old' });
    (PostQueries.updatePost as jest.Mock).mockResolvedValue({ title: 'new' });
    const result = await forumController.updatePost('1', 'new', '', 'jimmy', 'user');
    expect(result).toEqual({ title: 'new' });
  });

  it('updatePost - success (as superuser)', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'jimmy' });
    (PostQueries.updatePost as jest.Mock).mockResolvedValue({ title: 'new' });
    const result = await forumController.updatePost('1', 'new', 'new', 'hacker', 'superuser');
    expect(result).toEqual({ title: 'new' });
  });

  it('deletePost - not found throws NOT_FOUND', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await expect(forumController.deletePost('1', 'user', 'user')).rejects.toThrow('NOT_FOUND');
  });

  it('deletePost - unauthorized throws FORBIDDEN', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await expect(forumController.deletePost('1', 'hacker', 'user')).rejects.toThrow('FORBIDDEN');
  });

  it('deletePost - success', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'jimmy' });
    const result = await forumController.deletePost('1', 'jimmy', 'user');
    expect(result).toBe(true);
  });

  it('likePost - not found throws NOT_FOUND', async () => {
    (PostQueries.likePost as jest.Mock).mockResolvedValue(null);
    await expect(forumController.likePost('1', 'user')).rejects.toThrow('NOT_FOUND');
  });

  it('likePost - success', async () => {
    (PostQueries.likePost as jest.Mock).mockResolvedValue({ id: '1', likeCount: 1 });
    const result = await forumController.likePost('1', 'user');
    expect(result).toEqual({ id: '1', likeCount: 1 });
  });

  // ================= COMMENTS TESTS =================
  it('createComment - missing fields throws BAD_REQUEST', async () => {
    await expect(forumController.createComment('', 'content', 'author')).rejects.toThrow('BAD_REQUEST');
  });

  it('createComment - post not found throws NOT_FOUND', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await expect(forumController.createComment('1', 'content', 'author')).rejects.toThrow('NOT_FOUND');
  });

  it('createComment - success', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({});
    (CommentQueries.createComment as jest.Mock).mockResolvedValue({ id: 'c1' });
    const result = await forumController.createComment('1', 'content', 'author');
    expect(result).toEqual({ id: 'c1' });
  });

  it('getCommentsByPost - post not found throws NOT_FOUND', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await expect(forumController.getCommentsByPost('1')).rejects.toThrow('NOT_FOUND');
  });

  it('getCommentsByPost - success', async () => {
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({});
    (CommentQueries.getCommentsByPostId as jest.Mock).mockResolvedValue([]);
    const result = await forumController.getCommentsByPost('1');
    expect(result).toEqual([]);
  });

  it('updateComment - not found throws NOT_FOUND', async () => {
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue(null);
    await expect(forumController.updateComment('1', 'new', 'user', 'user')).rejects.toThrow('NOT_FOUND');
  });

  it('updateComment - unauthorized throws FORBIDDEN', async () => {
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await expect(forumController.updateComment('1', 'new', 'hacker', 'user')).rejects.toThrow('FORBIDDEN');
  });

  it('updateComment - success', async () => {
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'jimmy' });
    (CommentQueries.updateComment as jest.Mock).mockResolvedValue({ content: 'new' });
    const result = await forumController.updateComment('1', 'new', 'jimmy', 'user');
    expect(result).toEqual({ content: 'new' });
  });

  it('deleteComment - not found throws NOT_FOUND', async () => {
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue(null);
    await expect(forumController.deleteComment('1', 'user', 'user')).rejects.toThrow('NOT_FOUND');
  });

  it('deleteComment - unauthorized throws FORBIDDEN', async () => {
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await expect(forumController.deleteComment('1', 'hacker', 'user')).rejects.toThrow('FORBIDDEN');
  });

  it('deleteComment - success', async () => {
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'jimmy' });
    const result = await forumController.deleteComment('1', 'jimmy', 'user');
    expect(result).toBe(true);
  });
});