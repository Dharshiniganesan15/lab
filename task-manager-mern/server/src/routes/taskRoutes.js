import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { createTask, listTasks, getTask, updateTask, deleteTask } from '../controllers/taskController.js';

const router = Router();

router.use(authRequired);

router.get('/', listTasks);
router.post('/', requireRole('leader'), createTask);
router.get('/:id', getTask);
router.put('/:id', updateTask);
router.delete('/:id', requireRole('leader'), deleteTask);

export default router;
