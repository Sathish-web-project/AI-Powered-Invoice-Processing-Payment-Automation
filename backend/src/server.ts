import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server as SocketIOServer } from 'socket.io';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRouter from './modules/auth.router.js';
import dashboardRouter from './modules/dashboard.router.js';
import invoicesRouter from './modules/invoices.router.js';
import uploadsRouter from './modules/uploads.router.js';
import processingRouter from './modules/processing.router.js';
import procurementRouter from './modules/procurement.router.js';
import financeRouter from './modules/finance.router.js';
import intelligenceRouter from './modules/intelligence.router.js';
import adminRouter from './modules/admin.router.js';

const app = express();
const server = http.createServer(app);

export const io = new SocketIOServer(server, {
  cors: { origin: env.CORS_ORIGIN, methods: ['GET', 'POST'] },
});

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'InvoiceAI REST API',
    version: '1.0.0',
    description: 'Intelligent Accounts Payable & Payment Automation Platform API',
  },
  paths: {
    '/health': { get: { summary: 'Health check', responses: { '200': { description: 'OK' } } } },
    '/api/v1/auth/login': { post: { summary: 'Authenticate user', responses: { '200': { description: 'JWT token' } } } },
    '/api/v1/dashboard': { get: { summary: 'Dashboard KPIs & trends', responses: { '200': { description: 'Metrics' } } } },
    '/api/v1/invoices': { get: { summary: 'List invoices', responses: { '200': { description: 'Invoices' } } } },
  },
};

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'invoiceai-backend', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/dashboard', dashboardRouter);
app.use('/api/v1/invoices', invoicesRouter);
app.use('/api/v1/uploads', uploadsRouter);
app.use('/api/v1', processingRouter);
app.use('/api/v1', procurementRouter);
app.use('/api/v1', financeRouter);
app.use('/api/v1', intelligenceRouter);
app.use('/api/v1', adminRouter);

app.use(errorHandler);

io.on('connection', (socket) => {
  socket.on('join:org', (orgId: string) => {
    socket.join(`org:${orgId}`);
  });
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(env.PORT, () => {
    console.log(`[InvoiceAI Backend] Running on http://localhost:${env.PORT}`);
    console.log(`[InvoiceAI Docs] Swagger UI at http://localhost:${env.PORT}/api/docs`);
  });
}

export default app;
