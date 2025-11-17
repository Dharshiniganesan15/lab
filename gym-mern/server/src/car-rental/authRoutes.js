import { Router } from 'express';
import { login, me, register } from './authController.js';
import { authRequired } from './auth.js';

const router = Router();

router.post('/register', register); // public user registration
router.post('/login', login);
router.get('/me', authRequired, me);

export default router;
