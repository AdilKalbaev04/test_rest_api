import { AppDataSource } from '../../data-source.js';
import { User } from '../user/user.entity.js';
import { UserSession } from './user-session.entity.js';
import { AppError } from '../../shared/utils/AppError.js';
import { hashValue, compareValue } from '../../shared/utils/crypto.js';
import { signAccessToken, signRefreshToken } from '../../shared/utils/tokens.js';
import { StatusCodes } from 'http-status-codes';
import jwt from 'jsonwebtoken';
import { IsNull } from 'typeorm';
import { config } from '../../config/config.js';

export class AuthService {
  private static userRepo = AppDataSource.getRepository(User);
  private static sessionRepo = AppDataSource.getRepository(UserSession);

  static async register(email: string, password: string, deviceId?: string) {
    const existing = await this.userRepo.findOne({ where: { email } });
    if (existing) {
      throw new AppError(StatusCodes.CONFLICT, 'User already exists');
    }

    const passwordHash = await hashValue(password);
    const user = await this.userRepo.save({
      email,
      password_hash: passwordHash,
    });

    const finalDeviceId = deviceId || `device-${user.id}-${Date.now()}`;
    const tokens = await this.issueTokens(user, finalDeviceId);

    return { user, tokens };
  }

  static async login(email: string, password: string, deviceId?: string) {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user || !(await compareValue(password, user.password_hash))) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid credentials');
    }

    const finalDeviceId = deviceId || `device-${user.id}-${Date.now()}`;
    const tokens = await this.issueTokens(user, finalDeviceId);

    return { user, tokens };
  }

  static async refresh(refreshToken: string) {
    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(refreshToken, config.jwt.refreshSecret) as jwt.JwtPayload;
    } catch (err) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid refresh token');
    }

    if (payload.typ !== 'refresh') {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid token type');
    }

    if (!payload.jti) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid refresh token');
    }

    const session = await this.sessionRepo.findOne({
      where: { refresh_jti: payload.jti, revoked_at: IsNull() },
      relations: ['user'],
    });

    if (!session) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Refresh token revoked');
    }

    if (session.refresh_expires_at.getTime() < Date.now()) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Refresh token expired');
    }

    const matches = await compareValue(refreshToken, session.refresh_token_hash);
    if (!matches) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid refresh token');
    }

    const user = session.user;
    const finalDeviceId = (payload.deviceId as string) || session.device_id;
    
    // Issue new tokens
    const access = signAccessToken(String(user.id), finalDeviceId);
    const refresh = signRefreshToken(String(user.id), finalDeviceId);
    const refreshHash = await hashValue(refresh.token);
    const refreshPayload = jwt.decode(refresh.token) as jwt.JwtPayload;

    session.access_jti = access.jti;
    session.refresh_jti = refresh.jti;
    session.refresh_token_hash = refreshHash;
    session.refresh_expires_at = new Date((refreshPayload.exp || 0) * 1000);
    await this.sessionRepo.save(session);

    return {
      access_token: access.token,
      refresh_token: refresh.token,
      token_type: 'Bearer',
      expires_in: access.expiresIn,
    };
  }

  static async logout(accessJti: string) {
    const session = await this.sessionRepo.findOne({
      where: { access_jti: accessJti, revoked_at: IsNull() },
    });

    if (session) {
      session.revoked_at = new Date();
      await this.sessionRepo.save(session);
    }
  }

  private static async issueTokens(user: User, deviceId: string) {
    const access = signAccessToken(String(user.id), deviceId);
    const refresh = signRefreshToken(String(user.id), deviceId);
    const refreshHash = await hashValue(refresh.token);
    const refreshPayload = jwt.decode(refresh.token) as jwt.JwtPayload;

    await this.sessionRepo.save({
      user,
      device_id: deviceId,
      access_jti: access.jti,
      refresh_jti: refresh.jti,
      refresh_token_hash: refreshHash,
      refresh_expires_at: new Date((refreshPayload.exp || 0) * 1000),
      revoked_at: null,
    });

    return {
      access_token: access.token,
      refresh_token: refresh.token,
      token_type: 'Bearer',
      expires_in: access.expiresIn,
    };
  }
}
