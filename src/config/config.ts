import dotenv from 'dotenv';
import { z } from 'zod';
import path from 'path';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.string().default('3306'),
  DB_USER: z.string().default('root'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().default('test_db'),
  JWT_ACCESS_SECRET: z.string().min(1),
  JWT_REFRESH_SECRET: z.string().min(1),
  JWT_ACCESS_TTL_MIN: z.string().default('15'),
  JWT_REFRESH_TTL_DAYS: z.string().default('30'),
  CORS_ORIGIN: z.string().default('*'),
  STORAGE_DIR: z.string().default('storage'),
});

const env = envSchema.parse(process.env);

export const config = {
  port: parseInt(env.PORT, 10),
  env: env.NODE_ENV,
  db: {
    host: env.DB_HOST,
    port: parseInt(env.DB_PORT, 10),
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    connectRetries: 5,
    connectDelayMs: 5000,
  },
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtlMin: parseInt(env.JWT_ACCESS_TTL_MIN, 10),
    refreshTtlDays: parseInt(env.JWT_REFRESH_TTL_DAYS, 10),
  },
  cors: {
    origin: env.CORS_ORIGIN,
  },
  storageDir: path.resolve(process.cwd(), env.STORAGE_DIR),
  cookies: {
    accessName: 'access_token',
    refreshName: 'refresh_token',
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
  },
};
