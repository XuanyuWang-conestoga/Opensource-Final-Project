// tests/controllers/user.test.ts
import userController from '../../controllers/user';
import { UserQueries } from '../../infrastructure/mongodb/queries/user';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as authMiddleware from '../../ports/rest/middleware/authentication';

jest.mock('../../infrastructure/mongodb/queries/user');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../ports/rest/middleware/authentication');

describe('User Controller (Pure Logic) - 100% Line Coverage', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('createUser - missing fields throws BAD_REQUEST', async () => {
    await expect(userController.createUser('', '')).rejects.toThrow('BAD_REQUEST');
  });

  it('createUser - success', async () => {
    (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
    (bcrypt.hash as jest.Mock).mockResolvedValue('hash');
    (UserQueries.createUser as jest.Mock).mockResolvedValue({ userName: 'jimmy', role: 'user' });

    const result = await userController.createUser('jimmy', 'pass');
    expect(result).toEqual({ userName: 'jimmy', role: 'user' });
  });

  it('loginJwt - user not found throws UNAUTHORIZED', async () => {
    (UserQueries.findUserByUsername as jest.Mock).mockResolvedValue(null);
    await expect(userController.loginJwt('user', 'pass')).rejects.toThrow('UNAUTHORIZED');
  });

  it('loginJwt - wrong password throws UNAUTHORIZED', async () => {
    (UserQueries.findUserByUsername as jest.Mock).mockResolvedValue({ userPassword: 'hashed' });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    await expect(userController.loginJwt('user', 'wrong')).rejects.toThrow('UNAUTHORIZED');
  });

  it('loginJwt - success (and pushes token to DB)', async () => {
    (UserQueries.findUserByUsername as jest.Mock).mockResolvedValue({ userPassword: 'hashed' });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (authMiddleware.generateAccessToken as jest.Mock).mockReturnValue('access');
    (authMiddleware.generateRefreshToken as jest.Mock).mockReturnValue('mock_refresh_token');

    const result = await userController.loginJwt('user', 'pass');
    expect(result).toEqual({ accessToken: 'access', refreshToken: 'mock_refresh_token' });
  });

  it('getAllUsers - success', async () => {
    const mockDate = new Date();
    (UserQueries.findAllUsers as jest.Mock).mockResolvedValue([{ userName: 'jimmy', role: 'user', createdAt: mockDate, userPassword: 'hidden' }]);
    
    const result = await userController.getAllUsers();
    expect(result).toEqual([{ userName: 'jimmy', role: 'user', createdAt: mockDate }]);
  });

  it('checkUserAuthenticated - missing user throws UNAUTHORIZED', () => {
    expect(() => userController.checkUserAuthenticated(null)).toThrow('UNAUTHORIZED');
  });

  it('checkUserAuthenticated - success', () => {
    const result = userController.checkUserAuthenticated({ name: 'jimmy' });
    expect(result.message).toBe('user has access');
  });

  it('refreshToken - missing token throws UNAUTHORIZED', () => {
    expect(() => userController.refreshToken('')).toThrow('UNAUTHORIZED');
  });

  it('refreshToken - token not in DB throws FORBIDDEN', () => {
    expect(() => userController.refreshToken('fake_token')).toThrow('FORBIDDEN');
  });

  it('refreshToken - jwt verify fails throws FORBIDDEN', () => {
    (jwt.verify as jest.Mock).mockImplementation(() => { throw new Error('invalid'); });
    expect(() => userController.refreshToken('mock_refresh_token')).toThrow('FORBIDDEN');
  });

  it('refreshToken - success', () => {
    (jwt.verify as jest.Mock).mockReturnValue({ name: 'jimmy' });
    (authMiddleware.generateAccessToken as jest.Mock).mockReturnValue('new_access');
    
    const result = userController.refreshToken('mock_refresh_token');
    expect(result).toEqual({ accessToken: 'new_access' });
  });

  it('logout - handles missing token gracefully', () => {
    const result = userController.logout('');
    expect(result).toBe(true);
  });

  it('logout - removes token from DB successfully', () => {
    const result = userController.logout('mock_refresh_token');
    expect(result).toBe(true);

    expect(() => userController.refreshToken('mock_refresh_token')).toThrow('FORBIDDEN');
  });
});