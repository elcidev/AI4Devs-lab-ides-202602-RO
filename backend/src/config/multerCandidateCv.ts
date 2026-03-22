import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import multer from 'multer';
import { ALLOWED_CV_MIMES, MAX_CV_BYTES } from '../utils/candidateValidation';

const uploadRoot = path.join(process.cwd(), 'uploads', 'candidates');

export function ensureUploadDir(): void {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadRoot);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    cb(null, `${Date.now()}-${randomUUID()}${ext}`);
  },
});

export const uploadCandidateCv = multer({
  storage,
  limits: { fileSize: MAX_CV_BYTES },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_CV_MIMES.has(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error('INVALID_CV_TYPE'));
  },
});

export function relativeStoredPath(filename: string): string {
  return path.posix.join('candidates', path.basename(filename));
}
