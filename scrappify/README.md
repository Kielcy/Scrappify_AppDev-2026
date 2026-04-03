# Scrappify — Scrap Business Management System

## Quick Start (Docker)

```bash
cd scrappify
cp .env.example .env
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- PostgreSQL: localhost:5432

## Local Development (WSL)

### Backend
```bash
cd backend
./mvnw spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm run dev   # runs on http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register admin |
| POST | /api/auth/login | Login + get JWT |

All other endpoints require `Authorization: Bearer <token>` header.

## Auth Flow

1. Register at `/register`
2. Login at `/login` → JWT stored in localStorage
3. All protected routes redirect to `/login` if no token
