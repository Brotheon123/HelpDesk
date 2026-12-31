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

// Query string values arrive as text. Empty means "no filter".
const optional = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

export const listQuerySchema = z.object({
  search: optional(z.string().trim().max(100)),
  status: optional(z.enum(['Open', 'InProgress', 'Resolved', 'Closed'])),
  priority: optional(z.enum(['Low', 'Medium', 'High', 'Urgent'])),
  categoryId: optional(z.coerce.number().int().positive().max(2147483647)),
  overdue: optional(z.enum(['true', 'false'])),
  sort: z.enum(['newest', 'oldest', 'priority', 'due']).default('newest'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListQuery = z.infer<typeof listQuerySchema>;
