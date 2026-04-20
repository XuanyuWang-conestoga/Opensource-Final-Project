// src/ports/rest/routes/admin.ts
import express from 'express';
import { authenticateToken, authorizeSuperUser } from '../middleware/authentication';
import adminController from '../../../controllers/admin';

const router = express.Router();

router.get('/stats', authenticateToken, authorizeSuperUser, adminController.getStatistics);

export = router;