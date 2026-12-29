import { z } from 'zod';

export const createTicketSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1).max(5000),
  categoryId: z.number().int().positive(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
});

export const ticketIdSchema = z.coerce.number().int().positive().max(2147483647);

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
