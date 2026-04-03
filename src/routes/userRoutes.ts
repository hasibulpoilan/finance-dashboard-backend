import { Router } from 'express';
import { getUsers, updateUser, deleteUser } from '../controllers/userController';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { updateUserSchema, userIdSchema } from '../schemas/userSchemas';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticateToken);
// Only ADMIN can manage users
router.use(authorizeRole(['ADMIN']));

router.get('/', getUsers);
router.put('/:id', validateRequest(updateUserSchema), updateUser);
router.delete('/:id', validateRequest(userIdSchema), deleteUser);

export default router;
