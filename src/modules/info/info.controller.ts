import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AuthRequest } from '../../shared/middleware/auth.middleware.js';

export class InfoController {
  static async getInfo(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // In a real app, we might fetch more user info or system info.
      // For now, just return the user ID from the token as per original implementation.
      const userId = req.auth!.userId;
      res.status(StatusCodes.OK).json({ id: userId });
    } catch (error) {
      next(error);
    }
  }
}
