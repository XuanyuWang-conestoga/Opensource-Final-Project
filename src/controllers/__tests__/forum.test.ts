import { Request, Response } from 'express';
import forumController from '../../controllers/forum';
import { PostQueries } from '../../infrastructure/mongodb/queries/post';
import { CommentQueries } from '../../infrastructure/mongodb/queries/comment';

jest.mock('../../infrastructure/mongodb/queries/post');
jest.mock('../../infrastructure/mongodb/queries/comment');

const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

describe('Forum Controller - 100% Line Coverage', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  const reqBase = { user: { name: 'user1', role: 'user' } };

  it('createPost - missing fields', async () => {
    const res = mockResponse();
    await forumController.createPost({ body: {}, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('createPost - success', async () => {
    const res = mockResponse();
    (PostQueries.createPost as jest.Mock).mockResolvedValue({});
    await forumController.createPost({ body: { title: 'a', content: 'b' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('getAllPosts - success', async () => {
    const res = mockResponse();
    (PostQueries.getAllPosts as jest.Mock).mockResolvedValue([]);
    await forumController.getAllPosts({} as any, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('getPostById - not found', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await forumController.getPostById({ params: { id: '1' } } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('getPostById - success', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({});
    await forumController.getPostById({ params: { id: '1' } } as any, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('updatePost - not found', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await forumController.updatePost({ params: { id: '1' }, body: {}, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('updatePost - unauthorized', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await forumController.updatePost({ params: { id: '1' }, body: {}, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('updatePost - success', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'user1', title: 'old', content: 'old' });
    (PostQueries.updatePost as jest.Mock).mockResolvedValue({});
    await forumController.updatePost({ params: { id: '1' }, body: { title: 'new', content: 'new' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('deletePost - not found', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await forumController.deletePost({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('deletePost - unauthorized', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await forumController.deletePost({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('deletePost - success', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({ author: 'user1' });
    await forumController.deletePost({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(204);
  });

  it('createComment - missing fields', async () => {
    const res = mockResponse();
    await forumController.createComment({ body: {}, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('createComment - post not found', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await forumController.createComment({ body: { postId: '1', content: 'c' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('createComment - success', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({});
    (CommentQueries.createComment as jest.Mock).mockResolvedValue({});
    await forumController.createComment({ body: { postId: '1', content: 'c' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('getCommentsByPost - post not found', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue(null);
    await forumController.getCommentsByPost({ params: { postId: '1' } } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('getCommentsByPost - success', async () => {
    const res = mockResponse();
    (PostQueries.getPostById as jest.Mock).mockResolvedValue({});
    (CommentQueries.getCommentsByPostId as jest.Mock).mockResolvedValue([]);
    await forumController.getCommentsByPost({ params: { postId: '1' } } as any, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('updateComment - not found', async () => {
    const res = mockResponse();
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue(null);
    await forumController.updateComment({ params: { id: '1' }, body: {}, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('updateComment - unauthorized', async () => {
    const res = mockResponse();
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await forumController.updateComment({ params: { id: '1' }, body: {}, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('updateComment - success', async () => {
    const res = mockResponse();
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'user1' });
    (CommentQueries.updateComment as jest.Mock).mockResolvedValue({});
    await forumController.updateComment({ params: { id: '1' }, body: { content: 'c' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('deleteComment - not found', async () => {
    const res = mockResponse();
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue(null);
    await forumController.deleteComment({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('deleteComment - unauthorized', async () => {
    const res = mockResponse();
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'otherUser' });
    await forumController.deleteComment({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('deleteComment - success', async () => {
    const res = mockResponse();
    (CommentQueries.getCommentById as jest.Mock).mockResolvedValue({ author: 'user1' });
    await forumController.deleteComment({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(204);
  });

  it('likePost - not found', async () => {
    const res = mockResponse();
    (PostQueries.likePost as jest.Mock).mockResolvedValue(null);
    await forumController.likePost({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('likePost - success', async () => {
    const res = mockResponse();
    (PostQueries.likePost as jest.Mock).mockResolvedValue({});
    await forumController.likePost({ params: { id: '1' }, ...reqBase } as any, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });
});