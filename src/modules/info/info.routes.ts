import { Router } from 'express';
import { InfoController } from './info.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.middleware.js';

const router = Router();

router.get('/info', authMiddleware, InfoController.getInfo);

export const infoRouter = router;
