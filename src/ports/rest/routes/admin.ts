import express from 'express';
import { authenticateToken, authorizeSuperUser } from '../middleware/authentication';
import adminHandler from '../../../infrastructure/adminHandler';

const router = express.Router();

router.get('/stats', authenticateToken, authorizeSuperUser, adminHandler.getStatistics);

export = router;
