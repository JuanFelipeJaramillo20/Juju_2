import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';

import apiRoutes from './routes';

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use('/api/v1', apiRoutes);

interface AppError extends Error {
  status?: number;
}

app.use((err: AppError, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  const status = err.status ?? 500;

  res.status(status).json({
    message: err.message || 'Error interno del servidor',
  });
});



export default app;
