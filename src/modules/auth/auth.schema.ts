import { z } from 'zod';

export const signupSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    device_id: z.string().optional(),
  }),
});

export const signinSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string(),
    device_id: z.string().optional(),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refresh_token: z.string().optional(),
  }),
  cookies: z.object({
    refresh_token: z.string().optional(),
  }).optional(),
});
