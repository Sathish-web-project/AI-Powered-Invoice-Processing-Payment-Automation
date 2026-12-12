import dotenv from 'dotenv';
dotenv.config();

export const env = {
  PORT: Number(process.env.BACKEND_PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://invoiceai:invoiceai@localhost:5432/invoiceai',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  JWT_SECRET: process.env.JWT_SECRET || 'dev-only-change-in-production-secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  UPLOAD_DIR: process.env.UPLOAD_DIR || './storage/uploads',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:8443',
};
