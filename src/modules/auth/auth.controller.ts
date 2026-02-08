import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AuthService } from './auth.service.js';
import { config } from '../../config/config.js';
import { AppError } from '../../shared/utils/AppError.js';
import { AuthRequest } from '../../shared/middleware/auth.middleware.js';

export class AuthController {
  static async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, device_id } = req.body;
      const { tokens } = await AuthService.register(email, password, device_id);

      AuthController.setAuthCookies(res, tokens.access_token, tokens.refresh_token);
      res.status(StatusCodes.CREATED).json(tokens);
    } catch (error) {
      next(error);
    }
  }

  static async signin(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, device_id } = req.body;
      const { tokens } = await AuthService.login(email, password, device_id);

      AuthController.setAuthCookies(res, tokens.access_token, tokens.refresh_token);
      res.status(StatusCodes.OK).json(tokens);
    } catch (error) {
      next(error); // Pass to global error handler
    }
  }

  static async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken =
        (req.cookies?.[config.cookies.refreshName] as string | undefined) ||
        (req.body?.refresh_token as string | undefined);

      if (!refreshToken) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'Refresh token required');
      }

      const tokens = await AuthService.refresh(refreshToken);

      AuthController.setAuthCookies(res, tokens.access_token, tokens.refresh_token);
      res.status(StatusCodes.OK).json(tokens);
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const accessJti = req.auth?.jti;
      if (accessJti) {
        await AuthService.logout(accessJti);
      }
      AuthController.clearAuthCookies(res);
      res.status(StatusCodes.OK).json({ ok: true });
    } catch (error) {
      next(error);
    }
  }

  private static setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const accessMaxAgeMs = config.jwt.accessTtlMin * 60 * 1000;
    const refreshMaxAgeMs = config.jwt.refreshTtlDays * 24 * 60 * 60 * 1000;
    const cookieOptions = {
      httpOnly: true,
      secure: config.cookies.secure,
      sameSite: config.cookies.sameSite,
      path: '/',
    } as const;

    res.cookie(config.cookies.accessName, accessToken, {
      ...cookieOptions,
      maxAge: accessMaxAgeMs,
    });
    res.cookie(config.cookies.refreshName, refreshToken, {
      ...cookieOptions,
      maxAge: refreshMaxAgeMs,
    });
  }

  private static clearAuthCookies(res: Response) {
    const cookieOptions = {
      httpOnly: true,
      secure: config.cookies.secure,
      sameSite: config.cookies.sameSite,
      path: '/',
    } as const;

    res.clearCookie(config.cookies.accessName, cookieOptions);
    res.clearCookie(config.cookies.refreshName, cookieOptions);
  }
}
