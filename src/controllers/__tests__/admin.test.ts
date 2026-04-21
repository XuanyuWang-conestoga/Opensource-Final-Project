import adminController from '../../controllers/admin';
import { AdminQueries } from '../../infrastructure/mongodb/queries/admin';

jest.mock('../../infrastructure/mongodb/queries/admin');

describe('Admin Controller (Pure Logic)', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('should get stats successfully', async () => {
    const mockStats = { totalUsers: 10 };
    (AdminQueries.getSiteStatistics as jest.Mock).mockResolvedValue(mockStats);

    const result = await adminController.getStatistics();
    expect(result).toEqual(mockStats);
  });

  it('should throw NOT_FOUND if stats are null', async () => {
    (AdminQueries.getSiteStatistics as jest.Mock).mockResolvedValue(null);

    await expect(adminController.getStatistics()).rejects.toThrow('NOT_FOUND: Statistics not available');
  });
});