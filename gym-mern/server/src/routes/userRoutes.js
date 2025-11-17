import { Router } from 'express';
import { authRequired, requireRoles } from '../middleware/auth.js';
import { listUsers, createUser } from '../controllers/userController.js';

const router = Router();

router.use(authRequired);

router.get('/', requireRoles('admin'), listUsers);
router.post('/', requireRoles('admin'), createUser);

export default router;
