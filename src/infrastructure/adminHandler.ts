import { Request, Response } from 'express';
import adminController from '../controllers/admin';

const getStatistics = async (req: Request | any, res: Response) => {
  try {
    const stats = await adminController.getStatistics();
    
    res.status(200).json(stats);
  } catch (error: any) {
    const msg = error.message;
    if (msg.includes('NOT_FOUND')) {
      return res.status(404).json({ message: msg.replace('NOT_FOUND: ', '') });
    }
    
    console.error(`[Admin Server Error]: ${msg}`);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export default {
  getStatistics
};