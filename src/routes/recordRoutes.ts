import { Router } from 'express';
import {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} from '../controllers/recordController';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import {
  createRecordSchema,
  updateRecordSchema,
  filterRecordSchema,
  recordIdSchema,
} from '../schemas/recordSchemas';

const router = Router();

router.use(authenticateToken);

// Create record - Admin only
router.post(
  '/',
  authorizeRole(['ADMIN']),
  validateRequest(createRecordSchema),
  createRecord
);

// Read records - Admin & Analyst
router.get(
  '/',
  authorizeRole(['ADMIN', 'ANALYST']),
  validateRequest(filterRecordSchema),
  getRecords
);

router.get(
  '/:id',
  authorizeRole(['ADMIN', 'ANALYST']),
  validateRequest(recordIdSchema),
  getRecordById
);

// Update/Delete - Admin only
router.put(
  '/:id',
  authorizeRole(['ADMIN']),
  validateRequest(updateRecordSchema),
  updateRecord
);

router.delete(
  '/:id',
  authorizeRole(['ADMIN']),
  validateRequest(recordIdSchema),
  deleteRecord
);

export default router;
