import { Request, Response } from 'express';
import userController from '../controllers/user';

const handleError = (res: Response, error: any) => {
  const msg = error.message;
  if (msg.includes('BAD_REQUEST')) return res.status(400).json({ message: msg.replace('BAD_REQUEST: ', '') });
  if (msg.includes('UNAUTHORIZED')) return res.status(401).json({ message: msg.replace('UNAUTHORIZED: ', '') });
  if (msg.includes('FORBIDDEN')) return res.status(403).json({ message: msg.replace('FORBIDDEN: ', '') });
  if (msg.includes('NOT_FOUND')) return res.status(404).json({ message: msg.replace('NOT_FOUND: ', '') });

  console.error(`[User Server Error]: ${msg}`);
  return res.status(500).json({ message: 'Internal Server Error' });
};

const createUser = async (req: Request, res: Response) => {
  try {
    const { userName, userPassword, role } = req.body;
    const user = await userController.createUser(userName, userPassword, role);
    res.status(201).json(user);
  } catch (error) {
    handleError(res, error);
  }
};

const loginJwt = async (req: Request, res: Response) => {
  try {
    const { userName, userPassword } = req.body;
    const tokens = await userController.loginJwt(userName, userPassword);
    res.status(200).json(tokens);
  } catch (error) {
    handleError(res, error);
  }
};

const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await userController.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    handleError(res, error);
  }
};

const checkUserAuthenticated = async (req: Request | any, res: Response) => {
  try {
    const result = userController.checkUserAuthenticated(req.user);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error);
  }
};

const refreshToken = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    const newTokens = userController.refreshToken(token);
    res.status(200).json(newTokens);
  } catch (error) {
    handleError(res, error);
  }
};

const logout = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    userController.logout(token);
    res.status(204).send();
  } catch (error) {
    handleError(res, error);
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