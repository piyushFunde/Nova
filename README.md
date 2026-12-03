# Glass Iris

A single-file personal-finance assistant dashboard in [public/glass-iris.html](./public/glass-iris.html). The page contains its HTML, CSS, and vanilla JavaScript; it has no frontend framework or build step. The orb is rendered and animated on a canvas, so the page does not depend on a remote video asset.

## Open the dashboard

- Open `public/glass-iris.html` directly in a browser for the standalone UI.
- Or run `npm run dev` and open [http://localhost:3000](http://localhost:3000); the app root redirects to the standalone page.

The composer, quick actions, menus, voice input (where supported), search, and conversation list are interactive. This dashboard is currently a UI prototype: new prompts are added to the on-page recent list and are not sent to the Spring API or saved between reloads.

## Existing API

The separate `backend/` folder contains a Spring Boot API for JWT authentication, PostgreSQL conversation storage, and OpenAI responses. It is not connected to the standalone dashboard yet. To run it, configure the variables in [backend/.env.example](./backend/.env.example) in your shell or environment manager (`.env` files are not loaded automatically), then run:

```powershell
Set-Location backend
mvn spring-boot:run
```

The API requires a PostgreSQL database (Supabase PostgreSQL is supported), a Base64-encoded `JWT_SECRET`, and `OPENAI_API_KEY`. See the backend environment template for the full list.
