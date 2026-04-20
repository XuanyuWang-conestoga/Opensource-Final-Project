import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { generateAccessToken, generateRefreshToken } from '../ports/rest/middleware/authentication';
import { UserQueries } from '../infrastructure/mongodb/queries/user';
import { log } from 'console';

let refreshTokenDb: string[] = [];

const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userName = req.body.userName;
    console.log('Creating user with username:', userName);
    const userPassword = req.body.userPassword;
    const role = req.body.role || 'user';

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(userPassword, salt);

    const createUser = await UserQueries.createUser({
      userName,
      userPassword: hashedPassword,
      role
    });

    res.status(201).json({ userName: createUser.userName, role: createUser.role });
  } catch (error) {
    console.log(`Error creating user: ${(error as Error).message}`);
    res.status(500).json({
      message: `Error creating user: ${(error as Error).message}`
    });
  }
};

const loginJwt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await UserQueries.findUserByUsername(req.body.userName);
    console.log('User found:', user);
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const compareResult = await bcrypt.compare(req.body.userPassword, user.userPassword);
    if (!compareResult) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    refreshTokenDb.push(refreshToken);

    res.json({ accessToken, refreshToken });
  } catch (error) {
    console.log(`Error logging in: ${(error as Error).message}`);
    res.status(500).json({
      message: `Error logging in: ${(error as Error).message}`
    });
  }
};

const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await UserQueries.findAllUsers();
    res.status(200).json(users.map(u => ({ userName: u.userName, role: u.role, createdAt: u.createdAt })));
  } catch (error) {
    console.log(`Error retrieving users: ${(error as Error).message}`);
    res.status(500).json({
      message: `Error retrieving users: ${(error as Error).message}`
    });
  }
};

const checkUserAuthenticated = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    res.json({
      message: 'user has access',
      user,
    });
  } catch (error) {
    console.log(`Error checking authentication: ${(error as Error).message}`);
    res.status(500).json({
      message: `Error checking authentication: ${(error as Error).message}`
    });
  }
};

const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.body.token;
    if (!token) {
      return res.sendStatus(401);
    }

    if (!refreshTokenDb.includes(token)) {
      return res.sendStatus(403);
    }

    jwt.verify(token, '12345abc', (err: any, user: any) => {
      if (err) {
        return res.sendStatus(403);
      }

      const accessToken = generateAccessToken(user);
      res.json({ accessToken });
    });
  } catch (error) {
    console.log(`Error refreshing token: ${(error as Error).message}`);
    res.status(500).json({
      message: `Error refreshing token: ${(error as Error).message}`
    });
  }
};

const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.body.token;
    refreshTokenDb = refreshTokenDb.filter((refreshToken) => refreshToken !== token);
    res.sendStatus(204);
  } catch (error) {
    console.log(`Error logging out: ${(error as Error).message}`);
    res.status(500).json({
      message: `Error logging out: ${(error as Error).message}`
    });
  }
};

export default {
  createUser,
  loginJwt,
  getAllUsers,
  checkUserAuthenticated,
  refreshToken,
  logout,
};
