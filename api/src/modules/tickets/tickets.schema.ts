import { z } from 'zod';

export const createTicketSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1).max(5000),
  categoryId: z.number().int().positive(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
});

export const ticketIdSchema = z.coerce.number().int().positive().max(2147483647);

export type CreateTicketInput = z.infer<typeof createTicketSchema>;

export const assignSchema = z.object({
  assigneeId: z.number().int().positive().max(2147483647),
});

export const statusSchema = z.object({
  status: z.enum(['Open', 'InProgress', 'Resolved', 'Closed']),
});

export type TicketStatus = z.infer<typeof statusSchema>['status'];
