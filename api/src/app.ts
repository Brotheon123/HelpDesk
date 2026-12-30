import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { categoriesRouter } from './modules/categories/categories.routes';
import { ticketsRouter } from './modules/tickets/tickets.routes';
import { usersRouter } from './modules/users/users.routes';

export const app = express();
app.use(helmet());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/api/users', usersRouter);

app.use(errorHandler);
