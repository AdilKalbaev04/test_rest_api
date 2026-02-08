import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { FileService } from './file.service.js';
import { AuthRequest } from '../../shared/middleware/auth.middleware.js';
import { AppError } from '../../shared/utils/AppError.js';
import { StorageService } from '../../shared/services/storage.service.js';

export class FileController {
  static async upload(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'File is required');
      }
      const userId = req.auth!.userId;
      const record = await FileService.createFile(userId, req.file);

      res.status(StatusCodes.CREATED).json({
        id: record.id,
        original_name: record.original_name,
        extension: record.extension,
        mime_type: record.mime_type,
        size: record.size,
        uploaded_at: record.uploaded_at,
      });
    } catch (error) {
      next(error);
    }
  }

  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.auth!.userId;
      // Validated by Zod middleware, types are inferred or safe to cast if using strict schema, 
      // but here we used transform in schema so req.query.page should be number if validated.
      // However, express types req.query values as string | string[] | ParsedQs.
      // We manually cast or use the validated data from a property if we attached it.
      // For now, simple parsing or trusting validation.
      const page = req.query.page ? Number(req.query.page) : 1;
      const listSize = req.query.list_size ? Number(req.query.list_size) : 10;

      const result = await FileService.listFiles(userId, page, listSize);
      res.status(StatusCodes.OK).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async get(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.auth!.userId;
      const fileId = req.params.id as string;
      const file = await FileService.getFile(userId, fileId);

      res.status(StatusCodes.OK).json({
        id: file.id,
        original_name: file.original_name,
        extension: file.extension,
        mime_type: file.mime_type,
        size: file.size,
        uploaded_at: file.uploaded_at,
      });
    } catch (error) {
      next(error);
    }
  }

  static async download(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.auth!.userId;
      const fileId = req.params.id as string;
      const file = await FileService.getFile(userId, fileId);
      
      const fullPath = StorageService.getFilePath(file.stored_name);
      
      if (!StorageService.fileExists(file.stored_name)) {
        throw new AppError(StatusCodes.NOT_FOUND, 'File not found on disk');
      }

      res.download(fullPath, file.original_name);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.auth!.userId;
      const fileId = req.params.id as string;
      await FileService.deleteFile(userId, fileId);

      res.status(StatusCodes.OK).json({ ok: true });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.auth!.userId;
      const fileId = req.params.id as string;
      if (!req.file) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'File is required');
      }

      const updated = await FileService.updateFile(userId, fileId, req.file);

      res.status(StatusCodes.OK).json({
        id: updated.id,
        original_name: updated.original_name,
        extension: updated.extension,
        mime_type: updated.mime_type,
        size: updated.size,
        uploaded_at: updated.uploaded_at,
      });
    } catch (error) {
      next(error);
    }
  }
}
