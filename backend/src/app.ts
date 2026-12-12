import express, { type ErrorRequestHandler } from 'express';
import { AppError } from './lib/AppError';
import authRoutes from './routes/auth.routes';
import healthRoutes from './routes/health.routes';

const app = express();

app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);

const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  res.sendStatus(error instanceof AppError ? error.statusCode : 500);
};

app.use(handleError);

export default app;
