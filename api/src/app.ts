import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import { categoriesRouter } from './modules/categories/categories.routes';

export const app = express();
app.use(helmet());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/categories', categoriesRouter);

app.use(errorHandler);
