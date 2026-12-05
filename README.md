# Nova

An AI-powered conversational workspace built with **Next.js** (App Router + Tailwind CSS) and **Spring Boot** (Java 17 + PostgreSQL / H2 dev profile). It supports JWT authentication, saved conversation history, conversation management (create, rename, delete), a **DeepThink** reasoning mode, and any OpenAI-compatible AI provider (OpenAI, Google Gemini, Groq, OpenRouter, etc.).

## Pages & Routes

- `/` — Product landing page (`Nova`)
- `/benefits` — Detailed benefits overview
- `/pricing` — Starter, Pro, and Team plans
- `/faq` — Interactive frequently asked questions
- `/chat` — Authenticated AI chat workspace

## Run Locally (Quick Dev Mode)

1. Copy [backend/.env.example](./backend/.env.example) to `backend/.env` and set your AI provider credentials (for example, OpenAI or Google Gemini's OpenAI-compatible endpoint):

   ```env
   OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
   OPENAI_API_KEY=your-api-key
   OPENAI_MODEL=gemini-2.5-flash
   ```

2. Start the Spring Boot backend with the `dev` profile (uses an embedded H2 database so no PostgreSQL setup is required, and automatically loads `backend/.env`):

   ```powershell
   Set-Location backend
   mvn spring-boot:run "-Dspring-boot.run.profiles=dev"
   ```

3. In a separate terminal from the project root, start the Next.js frontend:

   ```powershell
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) and click **Start Free** (or go directly to [http://localhost:3000/chat](http://localhost:3000/chat)) to create an account.

## Run with PostgreSQL

For PostgreSQL or Supabase, configure `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET` (Base64-encoded 256-bit key), and `OPENAI_API_KEY` in `backend/.env` (see [backend/.env.example](./backend/.env.example)), then run:

```powershell
Set-Location backend
mvn spring-boot:run
```

The frontend proxies `/api/*` requests to `http://localhost:8080` by default; set `BACKEND_API_URL` in [.env.example](./.env.example) to override the backend URL.

## Deploy

1. **Backend (Render)**:
   - Create a new **Blueprint** or **Web Service** on [render.com](https://render.com) connected to this GitHub repo (uses [render.yaml](./render.yaml) and [backend/Dockerfile](./backend/Dockerfile)).
   - Set `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `FRONTEND_ORIGIN` (your Vercel URL), and `OPENAI_API_KEY` in Render's Environment settings.
2. **Frontend (Vercel)**:
   - Import this GitHub repo on [vercel.com](https://vercel.com).
   - Set `BACKEND_API_URL` to your deployed Render backend URL (e.g. `https://nova-chatbot-api.onrender.com`).

