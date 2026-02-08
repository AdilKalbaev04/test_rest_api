import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { IsNull } from 'typeorm';
import { AppDataSource } from '../../data-source.js';
import { config } from '../../config/config.js';
import { UserSession } from '../../modules/auth/user-session.entity.js';
import { AppError } from '../utils/AppError.js';
import { StatusCodes } from 'http-status-codes';

export interface AuthRequest extends Request {
  auth?: {
    userId: string;
    jti: string;
    deviceId?: string;
  };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const header = req.headers.authorization || '';
    const headerToken = header.startsWith('Bearer ') ? header.slice(7) : null;
    const cookieToken = req.cookies?.[config.cookies.accessName] as
      | string
      | undefined;
    const token = headerToken || cookieToken;

    if (!token) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Missing access token');
    }

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(token, config.jwt.accessSecret) as jwt.JwtPayload;
    } catch {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid access token');
    }

    if (payload.typ !== 'access') {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid token type');
    }
    if (!payload.jti) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid token');
    }

    const sessionRepo = AppDataSource.getRepository(UserSession);
    const session = await sessionRepo.findOne({
      where: { access_jti: payload.jti as string, revoked_at: IsNull() },
      relations: ['user'],
    });

    if (!session) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Token revoked');
    }

    req.auth = {
      userId: String(payload.sub),
      jti: payload.jti as string,
      deviceId: payload.deviceId as string | undefined, // Fixed: deviceId should be on payload if signed with it
      // Actually in tokens.ts we sign with deviceId: deviceId. Access token has it.
    };

    return next();
  } catch (err) {
    next(err);
  }
};



