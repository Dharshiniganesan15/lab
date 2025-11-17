import { Router } from 'express';
import { authRequired, requireRoles } from '../middleware/auth.js';
import { createCheckIn, listCheckIns } from '../controllers/checkinController.js';

const router = Router();

router.use(authRequired);

router.get('/', requireRoles('admin','trainer','receptionist'), listCheckIns);
router.post('/', requireRoles('member','receptionist'), createCheckIn);

export default router;
