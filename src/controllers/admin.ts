// src/controllers/admin.ts
import { Request, Response } from 'express';
import { AdminQueries } from '../infrastructure/mongodb/queries/admin';

const getStatistics = async (req: Request | any, res: Response) => {
  const stats = await AdminQueries.getSiteStatistics();
  res.status(200).json(stats);
};

export default {
  getStatistics
};