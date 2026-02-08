import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { validate } from '../../shared/middleware/validate.js';
import { authMiddleware } from '../../shared/middleware/auth.middleware.js';
import { signupSchema, signinSchema, refreshTokenSchema } from './auth.schema.js';

const router = Router();

router.post('/signup', validate(signupSchema), AuthController.signup);
router.post('/signin', validate(signinSchema), AuthController.signin);
router.post('/signin/new_token', validate(refreshTokenSchema), AuthController.refreshToken);
router.get('/logout', authMiddleware, AuthController.logout);

export const authRouter = router;
