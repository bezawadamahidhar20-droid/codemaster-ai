# CodeMaster AI Backend

Express backend for CodeMaster AI.

It provides:
- Groq-powered streaming AI chat over Server-Sent Events
- `/run-code` for local code execution during development/demo use
- Configurable CORS for deployed frontend URLs
- Basic rate limiting and request-size limits

## Quick Start

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Add your real Groq key in `backend/.env`:

```env
PORT=3001
GROQ_API_KEY=your_new_groq_api_key_here
CORS_ORIGIN=http://localhost:5173
```

Backend runs on `http://localhost:3001`.

## Health Check

```bash
curl http://localhost:3001/health
```

## Deployment

For Render/Railway:
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `GROQ_API_KEY`, `CORS_ORIGIN`, optional `PORT`

## Security Note

The `/run-code` endpoint is intended for development or controlled demos. It uses temporary files, timeouts, output limits, and regex-based blocking, but it is not a true sandbox. Before public production use with untrusted users, run code inside Docker/firecracker/isolated workers.
