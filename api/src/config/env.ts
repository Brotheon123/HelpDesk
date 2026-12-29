import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().default(3000),
  DB_SERVER: z.string(),
  DB_PORT: z.coerce.number().default(1433),
  DB_NAME: z.string(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_TRUST_CERT: z.enum(['true', 'false']).default('false'),
  JWT_SECRET: z.string().min(32),
});

export const env = schema.parse(process.env);
