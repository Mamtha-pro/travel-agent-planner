# Wanderly – AI Travel Agent

- `ai-agent-backend/` – Spring Boot REST API (port **8080**), Spring AI + Ollama
- `ai-agent-frontend/` – Angular standalone app with Angular Material (port **4200**)

## Run

Prerequisite: [Ollama](https://ollama.com) running with `ollama pull llama3.2`.

```powershell
# Backend (http://localhost:8080, Swagger: /swagger-ui.html)
cd ai-agent-backend
.\mvnw.cmd spring-boot:run

# Frontend (http://localhost:4200)
cd ai-agent-frontend
npm install
npm start
```

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/config` | UI bootstrap data (destinations, prompts, presets) |
| POST | `/api/chat` | `{message}` -> `{reply}`; `Conversation-Id` header |
| GET | `/api/flights?from&to&date` | Search flights |
| GET | `/api/flights/{id}/seats` | Seat map |
| POST | `/api/bookings` | `{flightId, passenger, email, seats[]}` |

CORS origins: `app.cors.allowed-origins` in `application.yml` (default `http://localhost:4200`).

## Production

`npm run build` outputs `ai-agent-frontend/dist`. `environment.prod.ts` uses a same-origin API (`''`),
so serve the build and proxy `/api` to the backend, or set `apiBaseUrl` and the CORS origin.
