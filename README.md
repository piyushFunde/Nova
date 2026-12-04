# Nova Chat

A minimal AI chat interface backed by the Spring API. It supports account registration and sign-in, saved conversations, and AI responses.

## Run locally

1. Start a PostgreSQL database and configure the required backend environment variables from [backend/.env.example](./backend/.env.example). Java does not load `.env` files automatically.
2. Start the API:

   ```powershell
   Set-Location backend
   mvn spring-boot:run
   ```

3. In a separate terminal, start the frontend:

   ```powershell
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) and create an account.

The backend needs PostgreSQL, a Base64-encoded `JWT_SECRET`, and an `OPENAI_API_KEY`. The frontend proxies `/api` requests to `http://localhost:8080` by default; set `BACKEND_API_URL` in the frontend environment to use a different backend URL. See [.env.example](./.env.example).
