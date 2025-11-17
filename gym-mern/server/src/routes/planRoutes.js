import { Router } from 'express';
import { authRequired, requireRoles } from '../middleware/auth.js';
import { createPlan, listPlans, getPlan, updatePlan, deletePlan } from '../controllers/planController.js';

const router = Router();

router.use(authRequired);

router.get('/', listPlans);
router.post('/', requireRoles('admin','trainer'), createPlan);
router.get('/:id', getPlan);
router.put('/:id', requireRoles('admin','trainer'), updatePlan);
router.delete('/:id', requireRoles('admin','trainer'), deletePlan);

export default router;
