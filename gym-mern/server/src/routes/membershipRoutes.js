import { Router } from 'express';
import { authRequired, requireRoles } from '../middleware/auth.js';
import { createMembership, listMemberships, updateMembership } from '../controllers/membershipController.js';

const router = Router();

router.use(authRequired);

router.get('/', requireRoles('admin','receptionist'), listMemberships);
router.post('/', requireRoles('admin','receptionist'), createMembership);
router.put('/:id', requireRoles('admin','receptionist'), updateMembership);

export default router;
