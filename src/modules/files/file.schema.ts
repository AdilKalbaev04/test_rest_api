import { z } from 'zod';

export const listFilesSchema = z.object({
  query: z.object({
    page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
    list_size: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
  }),
});

export const fileIdSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});
