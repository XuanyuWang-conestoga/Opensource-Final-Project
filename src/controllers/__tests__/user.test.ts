import { Request, Response } from 'express';
import userController from '../user';
import { UserQueries } from '../../infrastructure/mongodb/queries/user';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as authMiddleware from '../../ports/rest/middleware/authentication';

jest.mock('../../infrastructure/mongodb/queries/user');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../ports/rest/middleware/authentication');

const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.sendStatus = jest.fn().mockReturnValue(res);
  return res;
};

describe('User Controller - 100% Line Coverage', () => {
  beforeAll(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  beforeEach(() => { jest.clearAllMocks(); });

  // createUser
  it('createUser - success', async () => {
    const res = mockResponse();
    (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
    (bcrypt.hash as jest.Mock).mockResolvedValue('hash');
    (UserQueries.createUser as jest.Mock).mockResolvedValue({ userName: 'u', role: 'r' });
    await userController.createUser({ body: {} } as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('createUser - catch error', async () => {
    const res = mockResponse();
    (bcrypt.genSalt as jest.Mock).mockRejectedValue(new Error('err'));
    await userController.createUser({ body: {} } as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // loginJwt
  it('loginJwt - user not found', async () => {
    const res = mockResponse();
    (UserQueries.findUserByUsername as jest.Mock).mockResolvedValue(null);
    await userController.loginJwt({ body: {} } as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('loginJwt - invalid password', async () => {
    const res = mockResponse();
    (UserQueries.findUserByUsername as jest.Mock).mockResolvedValue({ userPassword: 'a' });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    await userController.loginJwt({ body: {} } as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('loginJwt - success (and pushes token)', async () => {
    const res = mockResponse();
    (UserQueries.findUserByUsername as jest.Mock).mockResolvedValue({ userPassword: 'a' });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (authMiddleware.generateAccessToken as jest.Mock).mockReturnValue('acc');
    (authMiddleware.generateRefreshToken as jest.Mock).mockReturnValue('mock_refresh_token');
    await userController.loginJwt({ body: {} } as any, res, jest.fn());
    expect(res.json).toHaveBeenCalled();
  });

  it('loginJwt - catch error', async () => {
    const res = mockResponse();
    (UserQueries.findUserByUsername as jest.Mock).mockRejectedValue(new Error('err'));
    await userController.loginJwt({ body: {} } as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // getAllUsers
  it('getAllUsers - success', async () => {
    const res = mockResponse();
    (UserQueries.findAllUsers as jest.Mock).mockResolvedValue([{ userName: 'u', role: 'r', createdAt: new Date() }]);
    await userController.getAllUsers({} as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('getAllUsers - catch error', async () => {
    const res = mockResponse();
    (UserQueries.findAllUsers as jest.Mock).mockRejectedValue(new Error('err'));
    await userController.getAllUsers({} as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // checkUserAuthenticated
  it('checkUserAuthenticated - success', async () => {
    const res = mockResponse();
    await userController.checkUserAuthenticated({ user: {} } as any, res, jest.fn());
    expect(res.json).toHaveBeenCalled();
  });

  it('checkUserAuthenticated - catch error', async () => {
    const res = mockResponse();
    // 强制报错来触发 catch
    const reqWithGetterError = { get user() { throw new Error('err'); } };
    await userController.checkUserAuthenticated(reqWithGetterError as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // refreshToken
  it('refreshToken - missing token', async () => {
    const res = mockResponse();
    await userController.refreshToken({ body: {} } as any, res, jest.fn());
    expect(res.sendStatus).toHaveBeenCalledWith(401);
  });

  it('refreshToken - token not in db', async () => {
    const res = mockResponse();
    await userController.refreshToken({ body: { token: 'invalid' } } as any, res, jest.fn());
    expect(res.sendStatus).toHaveBeenCalledWith(403);
  });

  it('refreshToken - jwt verify error', async () => {
    const res = mockResponse();
    // 使用之前 loginJwt 测试中注入的 'mock_refresh_token'
    (jwt.verify as jest.Mock).mockImplementation((token, secret, cb) => cb(new Error('err'), null));
    await userController.refreshToken({ body: { token: 'mock_refresh_token' } } as any, res, jest.fn());
    expect(res.sendStatus).toHaveBeenCalledWith(403);
  });

  it('refreshToken - success', async () => {
    const res = mockResponse();
    (jwt.verify as jest.Mock).mockImplementation((token, secret, cb) => cb(null, {}));
    (authMiddleware.generateAccessToken as jest.Mock).mockReturnValue('new_acc');
    await userController.refreshToken({ body: { token: 'mock_refresh_token' } } as any, res, jest.fn());
    expect(res.json).toHaveBeenCalledWith({ accessToken: 'new_acc' });
  });

  it('refreshToken - catch error', async () => {
    const res = mockResponse();
    const reqWithGetterError = { get body() { throw new Error('err'); } };
    await userController.refreshToken(reqWithGetterError as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // logout
  it('logout - success', async () => {
    const res = mockResponse();
    await userController.logout({ body: { token: 'mock_refresh_token' } } as any, res, jest.fn());
    expect(res.sendStatus).toHaveBeenCalledWith(204);
  });

  it('logout - catch error', async () => {
    const res = mockResponse();
    const reqWithGetterError = { get body() { throw new Error('err'); } };
    await userController.logout(reqWithGetterError as any, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
  });
});