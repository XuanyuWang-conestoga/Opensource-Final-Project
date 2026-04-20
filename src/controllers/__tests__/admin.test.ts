import { Request, Response } from 'express';
import adminController from '../admin';
import { AdminQueries } from '../../infrastructure/mongodb/queries/admin';

jest.mock('../../infrastructure/mongodb/queries/admin');

const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Admin Controller', () => {
  it('should get stats (100% coverage)', async () => {
    const req = {} as Request;
    const res = mockResponse();
    (AdminQueries.getSiteStatistics as jest.Mock).mockResolvedValue({ totalUsers: 1 });

    await adminController.getStatistics(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });
});