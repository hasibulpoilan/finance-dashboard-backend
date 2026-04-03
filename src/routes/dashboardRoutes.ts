import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboardController';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';

const router = Router();

// Apply auth middleware
router.use(authenticateToken);

// All roles (VIEWER, ANALYST, ADMIN) can access the dashboard summary
router.get(
  '/summary',
  authorizeRole(['VIEWER', 'ANALYST', 'ADMIN']),
  getDashboardSummary
);

export default router;
