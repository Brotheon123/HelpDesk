import { z } from 'zod';

export const commentSchema = z.object({
  body: z.string().trim().min(1).max(2000),
  isInternal: z.boolean().default(false),
});

export type CommentInput = z.infer<typeof commentSchema>;
