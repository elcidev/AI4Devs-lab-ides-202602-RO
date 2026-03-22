import { Router, Request, Response, NextFunction } from 'express';
import fs from 'fs';
import { prisma } from '../db';
import { optionalRecruiterAuth } from '../middleware/optionalRecruiterAuth';
import { uploadCandidateCv, ensureUploadDir, relativeStoredPath } from '../config/multerCandidateCv';
import { validateCandidateFields, ALLOWED_CV_MIMES } from '../utils/candidateValidation';

export const candidatesRouter = Router();

candidatesRouter.get('/autocomplete', optionalRecruiterAuth, async (_req, res, next) => {
  try {
    const [eduRows, expRows] = await Promise.all([
      prisma.candidate.findMany({
        where: { education: { not: null } },
        select: { education: true },
        distinct: ['education'],
        take: 50,
      }),
      prisma.candidate.findMany({
        where: { experience: { not: null } },
        select: { experience: true },
        distinct: ['experience'],
        take: 50,
      }),
    ]);
    res.json({
      education: eduRows.map((r) => r.education).filter(Boolean) as string[],
      experience: expRows.map((r) => r.experience).filter(Boolean) as string[],
    });
  } catch (e) {
    next(e);
  }
});

candidatesRouter.post(
  '/',
  optionalRecruiterAuth,
  (req: Request, res: Response, next: NextFunction) => {
    ensureUploadDir();
    uploadCandidateCv.single('cv')(req, res, (err: unknown) => {
      if (err) {
        next(err);
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as Record<string, unknown>;
      const parsed = validateCandidateFields(body);
      if (!parsed.ok) {
        if (req.file?.path) fs.unlink(req.file.path, () => undefined);
        res.status(400).json({ error: { message: parsed.message } });
        return;
      }

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: { message: 'Debe adjuntar un CV en PDF o DOCX.' } });
        return;
      }

      if (!ALLOWED_CV_MIMES.has(file.mimetype)) {
        fs.unlink(file.path, () => undefined);
        res.status(400).json({ error: { message: 'El CV debe ser PDF o DOCX.' } });
        return;
      }

      const rel = relativeStoredPath(file.filename);
      const candidate = await prisma.candidate.create({
        data: {
          ...parsed.data,
          cvStoredPath: rel,
          cvFileName: file.originalname,
        },
      });

      res.status(201).json({
        id: candidate.id,
        email: candidate.email,
        message: 'Candidato añadido correctamente.',
      });
    } catch (e) {
      next(e);
    }
  }
);
