import { Router } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { recordAuditLog } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });

const ALLOWED_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error('Only PDF, JPG, and PNG files are allowed'));
    }
    cb(null, true);
  },
});

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return sendError(res, 'No file uploaded', 400);

    const fileBuffer = fs.readFileSync(req.file.path);
    const sha256Hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    const existingDoc = await prisma.invoiceDocument.findFirst({
      where: { sha256Hash, invoice: { organizationId: req.user!.organizationId } },
      include: { invoice: { select: { id: true, invoiceNumber: true } } },
    });

    const tempInvNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoice = await prisma.invoice.create({
      data: {
        organizationId: req.user!.organizationId,
        invoiceNumber: tempInvNumber,
        invoiceDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 86400000),
        subtotal: 0,
        taxAmount: 0,
        totalAmount: 0,
        status: 'PROCESSING',
        processingStatus: 'PROCESSING',
        documents: {
          create: {
            fileName: req.file.originalname,
            mimeType: req.file.mimetype,
            fileSize: req.file.size,
            storagePath: req.file.path,
            sha256Hash,
          },
        },
      },
      include: { documents: true },
    });

    if (existingDoc) {
      await prisma.duplicateCheck.create({
        data: {
          sourceInvoiceId: invoice.id,
          matchedInvoiceId: existingDoc.invoiceId,
          matchType: 'EXACT_DOCUMENT_HASH',
          similarityScore: 1.0,
          reason: `Identical SHA-256 document hash to ${existingDoc.invoice.invoiceNumber}`,
          status: 'PENDING_REVIEW',
        },
      });
    }

    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      action: 'INVOICE_UPLOADED',
      entity: 'Invoice',
      entityId: invoice.id,
      updatedValues: { fileName: req.file.originalname, sha256Hash },
    });

    return sendSuccess(res, 'Document uploaded and queued for processing', {
      invoice,
      duplicateWarning: existingDoc ? `Matches document hash of ${existingDoc.invoice.invoiceNumber}` : null,
    }, 201);
  } catch (err) {
    next(err);
  }
});

router.get('/history', async (req, res, next) => {
  try {
    const docs = await prisma.invoiceDocument.findMany({
      where: { invoice: { organizationId: req.user!.organizationId } },
      include: { invoice: { select: { id: true, invoiceNumber: true, status: true, processingStatus: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return sendSuccess(res, 'Upload history retrieved', docs);
  } catch (err) {
    next(err);
  }
});

export default router;
