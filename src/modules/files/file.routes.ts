import { Router } from 'express';
import { FileController } from './file.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.middleware.js';
import { validate } from '../../shared/middleware/validate.js';
import { upload } from './file.upload.js';
import { listFilesSchema, fileIdSchema } from './file.schema.js';

const router = Router();

router.use(authMiddleware);

router.post('/file/upload', upload.single('file'), FileController.upload);
router.get('/file/list', validate(listFilesSchema), FileController.list);
router.get('/file/:id', validate(fileIdSchema), FileController.get);
router.get('/file/download/:id', validate(fileIdSchema), FileController.download);
router.delete('/file/delete/:id', validate(fileIdSchema), FileController.delete);
router.put('/file/update/:id', validate(fileIdSchema), upload.single('file'), FileController.update);

export const filesRouter = router;
