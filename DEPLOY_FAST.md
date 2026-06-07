# Deploy Fast Guide — CodeMaster AI

## 0. Security first

The previous ZIP contained real `.env` files. This cleaned ZIP removes them, but you must still rotate/regenerate any keys that were exposed before sharing or uploading to GitHub:

1. Regenerate the Groq API key.
2. Rotate the Supabase anon/publishable key if you exposed it publicly.
3. Never commit `.env` or `backend/.env`.

This ZIP includes only `.env.example` files.

## 1. Local check

```bash
npm install
npm run build
cd backend
npm install
node --check server.js
```

## 2. Frontend env

Create `.env` from `.env.example`:

```env
VITE_BACKEND_URL=http://localhost:3001
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

For deployment, change `VITE_BACKEND_URL` to your deployed backend URL, for example:

```env
VITE_BACKEND_URL=https://your-backend.onrender.com
```

If Supabase keys are blank, the app runs in demo mode.

## 3. Backend env

Create `backend/.env` from `backend/.env.example`:

```env
PORT=3001
GROQ_API_KEY=your_new_groq_api_key_here
CORS_ORIGIN=https://your-frontend-site.vercel.app
```

## 4. Deploy backend first

Render/Railway settings:
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`

Copy the deployed backend URL.

## 5. Deploy frontend

Vercel/Netlify settings:
- Build command: `npm run build`
- Output folder: `dist`
- Environment variable: `VITE_BACKEND_URL=https://your-backend-url`

## 6. Code runner warning

The built-in code runner is okay for local demos, but do not expose it to a large public audience without a real Docker/firecracker sandbox.
