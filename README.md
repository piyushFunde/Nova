# Nova

An AI-powered conversational workspace built with **Next.js** (App Router + Tailwind CSS) and **Spring Boot** (Java 17 + PostgreSQL / H2 dev profile). It supports JWT authentication, saved conversation history, conversation management (create, rename, delete), a **DeepThink** reasoning mode, and any OpenAI-compatible AI provider (OpenAI, Google Gemini, Groq, OpenRouter, etc.).

# Archtecture
```mermaid
flowchart TD

subgraph group_web["Web experience"]
  node_landing["Landing page<br/>[LandingPage.tsx]"]
  node_marketing["Marketing pages"]
  node_navigation["Marketing navigation<br/>[MarketingNav.tsx]"]
  node_faq["FAQ accordion<br/>[FaqAccordion.tsx]"]
  node_logo["Radial logo<br/>[RadialLogo.tsx]"]
  node_chatpage["Chat route<br/>[page.tsx]"]
  node_authpanel["Sign-in panel<br/>[AuthPanel.tsx]"]
  node_workspace["Chat workspace<br/>[ChatWorkspace.tsx]"]
  node_api["API client<br/>[api.ts]"]
end

subgraph group_identity["Identity and access"]
  node_authapi["Auth endpoints"]
  node_jwt["JWT service<br/>[JwtService.java]"]
  node_jwtfilter["JWT filter"]
  node_security["Security config"]
end

subgraph group_conversation["Conversation service"]
  node_conversationapi["Conversation API"]
  node_chatservice["Chat orchestration<br/>[ChatService.java]"]
end

subgraph group_storage["Persistence"]
  node_userentity["User account<br/>[User.java]"]
  node_userrepo["User repository"]
  node_conversationentity["Conversation record<br/>[Conversation.java]"]
  node_conversationrepo["Conversation repository"]
  node_messageentity["Message record<br/>[Message.java]"]
  node_messagerepo["Message repository"]
end

node_visitor(("Visitor"))
node_database[("Relational database")]
node_provider["AI provider"]

node_visitor -->|"visits"| node_landing
node_visitor -->|"browses"| node_marketing
node_visitor -->|"opens"| node_chatpage
node_landing -->|"renders"| node_navigation
node_marketing -->|"renders"| node_navigation
node_marketing -->|"renders"| node_faq
node_navigation -->|"renders"| node_logo
node_chatpage -->|"renders"| node_authpanel
node_chatpage -->|"renders"| node_workspace
node_authpanel -->|"authenticates via"| node_api
node_authpanel -->|"renders"| node_logo
node_workspace -->|"requests data"| node_api
node_api -->|"posts credentials"| node_authapi
node_api -->|"calls endpoints"| node_conversationapi
node_authapi -->|"looks up users"| node_userrepo
node_authapi -->|"issues tokens"| node_jwt
node_authapi -->|"creates accounts"| node_userentity
node_security -->|"registers filter"| node_jwtfilter
node_jwtfilter -->|"validates tokens"| node_jwt
node_conversationapi -->|"delegates chat"| node_chatservice
node_conversationapi -->|"reads and writes"| node_conversationrepo
node_conversationapi -->|"reads and deletes"| node_messagerepo
node_conversationapi -->|"finds account"| node_userrepo
node_chatservice -->|"loads and saves"| node_conversationrepo
node_chatservice -->|"loads and saves"| node_messagerepo
node_chatservice -->|"sends chat context"| node_provider
node_conversationrepo -.->|"persists records"| node_database
node_messagerepo -.->|"persists records"| node_database
node_userrepo -.->|"persists accounts"| node_database
node_conversationentity -->|"belongs to"| node_userentity
node_messageentity -->|"belongs to"| node_conversationentity

click node_landing "https://github.com/piyushfunde/nova/blob/main/src/components/LandingPage.tsx"
click node_marketing "https://github.com/piyushfunde/nova/tree/main/src/app"
click node_navigation "https://github.com/piyushfunde/nova/blob/main/src/components/MarketingNav.tsx"
click node_faq "https://github.com/piyushfunde/nova/blob/main/src/components/FaqAccordion.tsx"
click node_logo "https://github.com/piyushfunde/nova/blob/main/src/components/RadialLogo.tsx"
click node_chatpage "https://github.com/piyushfunde/nova/blob/main/src/app/chat/page.tsx"
click node_authpanel "https://github.com/piyushfunde/nova/blob/main/src/components/AuthPanel.tsx"
click node_workspace "https://github.com/piyushfunde/nova/blob/main/src/components/ChatWorkspace.tsx"
click node_api "https://github.com/piyushfunde/nova/blob/main/src/services/api.ts"
click node_authapi "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/auth/AuthController.java"
click node_jwt "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/auth/JwtService.java"
click node_jwtfilter "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/auth/JwtAuthenticationFilter.java"
click node_security "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/config/SecurityConfig.java"
click node_userentity "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/user/User.java"
click node_userrepo "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/user/UserRepository.java"
click node_conversationapi "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/chat/ConversationController.java"
click node_chatservice "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/chat/ChatService.java"
click node_conversationentity "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/chat/Conversation.java"
click node_conversationrepo "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/chat/ConversationRepository.java"
click node_messageentity "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/chat/Message.java"
click node_messagerepo "https://github.com/piyushfunde/nova/blob/main/backend/src/main/java/com/chatbot/chat/MessageRepository.java"

classDef toneNeutral fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef toneTeal fill:#ccfbf1,stroke:#0f766e,stroke-width:1.5px,color:#134e4a
class node_landing,node_marketing,node_navigation,node_faq,node_logo,node_chatpage,node_authpanel,node_workspace,node_api toneBlue
class node_authapi,node_jwt,node_jwtfilter,node_security,node_database toneAmber
class node_conversationapi,node_chatservice toneMint
class node_userentity,node_userrepo,node_conversationentity,node_conversationrepo,node_messageentity,node_messagerepo toneRose
class node_visitor,node_provider toneIndigo
## Pages & Routes

- `/` — Product landing page (`Nova`)
- `/benefits` — Detailed benefits overview
- `/pricing` — Starter, Pro, and Team plans
- `/faq` — Interactive frequently asked questions
- `/chat` — Authenticated AI chat workspace
```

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

