# JobEdge AI

AI-powered job finder and placement platform. Input your profile → discover career paths, search jobs, score fit, tailor resumes, and apply with an edge.

## Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18 + Vite + TypeScript + Tailwind |
| Backend  | Node.js + Express + TypeScript          |
| Database | PostgreSQL + Prisma ORM                 |
| Cache    | Redis                                   |
| AI       | Anthropic Claude API                    |

## Monorepo Structure

```
JobEdge/
├── apps/
│   ├── api/          # Express REST API (port 3001)
│   └── web/          # React frontend (port 5173)
├── packages/
│   └── shared/       # Shared TypeScript types & models
├── docker-compose.yml
└── pnpm-workspace.yaml
```

## Local Setup

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- Docker (for Postgres + Redis)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start infrastructure

```bash
docker compose up -d
```

### 3. Configure environment

```bash
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env and set ANTHROPIC_API_KEY
```

### 4. Run DB migrations

```bash
pnpm db:migrate
```

### 5. Start dev servers

```bash
pnpm dev
```

- API: http://localhost:3001
- Web: http://localhost:5173
- API docs: http://localhost:3001/api-docs

## API Endpoints

| Method | Path                | Description                        |
|--------|---------------------|------------------------------------|
| POST   | /api/profile        | Build or create a user profile     |
| GET    | /api/profile/:id    | Retrieve a profile by ID           |
| GET    | /api/jobs/search    | Search job listings                |
| POST   | /api/jobs/score     | Score a job fit for a profile      |
| POST   | /api/resume/tailor  | Tailor a resume to a job listing   |
| GET    | /api/resume/:id     | Retrieve a tailored resume by ID   |
| GET    | /health             | Health check                       |

Full OpenAPI spec: [`apps/api/openapi.yaml`](apps/api/openapi.yaml)

## Scripts

| Command           | Description                          |
|-------------------|--------------------------------------|
| `pnpm dev`        | Start all apps in parallel           |
| `pnpm dev:api`    | Start API only                       |
| `pnpm dev:web`    | Start web only                       |
| `pnpm build`      | Build all packages                   |
| `pnpm test`       | Run all tests                        |
| `pnpm db:migrate` | Run Prisma migrations                |
| `pnpm db:studio`  | Open Prisma Studio                   |
