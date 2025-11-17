import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { listUsers, createUser } from '../controllers/userController.js';

const router = Router();

router.use(authRequired, requireRole('leader'));

router.get('/', listUsers);
router.post('/', createUser);

export default router;
