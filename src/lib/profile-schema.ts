import { z } from 'zod';
export const profileSchema = z.object({
  display_name: z.string().trim().max(80),
  preferences: z.object({ language: z.enum(['zh-TW', 'en']) }),
});
