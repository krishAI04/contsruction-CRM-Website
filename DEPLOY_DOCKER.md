# Docker Deployment Guide

BuildFlow CRM now runs as a multi-service Docker project:

- `frontend`: React + Nginx
- `backend`: Django + Gunicorn
- `db`: PostgreSQL
- `redis`: Redis broker
- `celery-worker`: background email worker
- `ai-service`: FastAPI AI microservice

## Local Docker

```bash
docker compose build
docker compose up
```

Open:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger docs: http://localhost:8000/api/docs/
- FastAPI AI health: http://localhost:8010/health

## Required Production Environment Variables

Backend:

```env
SECRET_KEY=
DEBUG=False
ALLOWED_HOSTS=your-backend-domain.com
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com
DB_ENGINE=postgres
DB_NAME=
DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=5432
AI_MODE=mock
AI_SERVICE_URL=http://ai-service:8010
AI_DAILY_LIMIT=10
EMAIL_MODE=mock
CELERY_BROKER_URL=redis://redis:6379/0
CELERY_RESULT_BACKEND=redis://redis:6379/0
```

AI service:

```env
AI_MODE=mock
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
```

## Render

Render does not deploy one `docker-compose.yml` as a single web service. Use separate services:

1. PostgreSQL database
2. Redis instance
3. Backend Docker web service from `backend/Dockerfile`
4. Celery worker Docker background worker from `backend/Dockerfile`
5. FastAPI AI Docker web service from `ai-service/Dockerfile`
6. Frontend static/Docker service from `frontend/Dockerfile`

Set `AI_SERVICE_URL` in backend to the internal/public URL of the AI service.
Set `CELERY_BROKER_URL` and `CELERY_RESULT_BACKEND` to the Redis URL.

## Railway

Railway is usually simpler for this project:

1. Create PostgreSQL plugin.
2. Create Redis plugin.
3. Add services for backend, celery worker, ai-service, and frontend.
4. Use each folder's Dockerfile.
5. Add the same environment variables listed above.

## AWS

Recommended AWS path:

1. Push images to ECR.
2. Run services on ECS Fargate.
3. Use RDS PostgreSQL.
4. Use ElastiCache Redis.
5. Put frontend behind CloudFront or serve the Nginx container behind an ALB.
6. Put backend and AI service behind an ALB.

For a portfolio project, Railway or Render is enough. AWS is useful if you want to demonstrate cloud architecture knowledge.
