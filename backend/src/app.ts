import fs from 'fs';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import multer from 'multer';
import { candidatesRouter } from './routes/candidates';
import { MAX_CV_BYTES } from './utils/candidateValidation';

export const app = express();

const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  res.send('Hola LTI!');
});

app.use('/api/candidates', candidatesRouter);

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  const file = (req as Request & { file?: Express.Multer.File }).file;
  if (file?.path) {
    fs.unlink(file.path, () => undefined);
  }

  if (err instanceof Error && err.message === 'INVALID_CV_TYPE') {
    res.status(400).json({ error: { message: 'El CV debe ser PDF o DOCX.' } });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        error: { message: `El archivo no puede superar ${MAX_CV_BYTES / (1024 * 1024)} MB.` },
      });
      return;
    }
  }

  return next(err);
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const message = err instanceof Error ? err.message : 'unknown';
  console.error('Unhandled error:', message);
  res.status(500).json({ error: { message: 'Ha ocurrido un error. Inténtelo de nuevo más tarde.' } });
});
