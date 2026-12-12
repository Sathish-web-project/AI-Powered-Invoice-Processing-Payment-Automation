# InvoiceAI – Intelligent Accounts Payable, Automated

Enterprise-grade, 100% free and open-source AI-Powered Invoice Processing & Payment Automation SaaS.

## Architecture

- **Frontend** (`src/`): React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts, React Flow, TanStack Query & Table, Axios, Socket.IO Client.
- **Backend** (`backend/`): Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, JWT, bcryptjs, Zod, Decimal.js, BullMQ, Redis, Socket.IO, Swagger/OpenAPI.
- **AI Service** (`ai-service/`): Python, FastAPI, Pydantic, Tesseract OCR, PyMuPDF, Pillow, Scikit-learn, RapidFuzz, optional local Ollama integration with deterministic fallback.
- **Infrastructure** (`infrastructure/`): Docker Compose for PostgreSQL 16, Redis 7, and Mailpit.

## Local Development Setup

### 1. Start PostgreSQL, Redis & Mailpit
```bash
cp .env.example .env
docker compose -f infrastructure/docker-compose.yml up -d
```

### 2. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```
Swagger API Docs: `http://localhost:4000/api/docs`

### 3. Python AI & OCR Service Setup
```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 4. Frontend Setup
```bash
npm install
npm run dev
```
