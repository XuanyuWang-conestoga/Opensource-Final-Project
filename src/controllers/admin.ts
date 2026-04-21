import { AdminQueries } from '../infrastructure/mongodb/queries/admin';

const getStatistics = async () => {
  // 1. Fetch data from the infrastructure/data-access layer
  const stats = await AdminQueries.getSiteStatistics();
  
  // 2. Business Rule: Ensure data exists before returning. 
  // If not, throw a custom error string. The HTTP Adapter (Handler) 
  // will catch this and translate 'NOT_FOUND' into a 404 HTTP status code.
  if (!stats) {
    throw new Error('NOT_FOUND: Statistics not available');
  }

  // 3. Return the sanitized/validated data
  return stats;
};

export default {
  getStatistics
};