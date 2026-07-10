# BuildFlow CRM

AI-powered CRM for construction businesses to manage leads, site visits, proposals, follow-ups, email communication, sales performance, and client conversion.

BuildFlow is built as a portfolio-grade full-stack project, but the workflow is realistic enough for a small construction company: leads arrive from ads, websites, Excel files, or walk-ins; sales teams contact them; AI helps with scoring and communication; managers track conversion and revenue.

## Live Product Flow

```text
Lead created/imported
-> Auto/manual assignment
-> AI lead score
-> Contacted
-> Follow-up message
-> Site visit scheduled
-> Site visit completed
-> AI meeting summary
-> Proposal generated
-> Proposal sent
-> Negotiation
-> Won -> Client created
   or
-> Lost -> Reason stored for analytics
```

## Core Features

- Lead CRUD with search, filtering, pagination, and Excel/CSV import
- Manual walk-in lead entry
- Auto assignment by city, budget, conversion rate, then round robin
- Role-based access control: Admin, Manager, Sales Executive, Viewer
- JWT authentication
- Activity timeline for lead changes, calls, meetings, AI actions, proposals, and email
- AI lead scoring, follow-up generation, proposal drafting, and meeting summaries
- Gemini support with mock fallback mode
- FastAPI AI microservice for separated AI workloads
- Proposal approval and PDF export
- Email queue with mock mode and SMTP support
- Celery + Redis async email sending
- Won lead to client conversion
- Lost lead reason tracking and reopen flow
- Manager dashboard for conversion, revenue, sources, funnel, and salesperson performance
- Swagger/OpenAPI documentation
- GitHub Actions CI
- Docker + Docker Compose setup

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, TanStack Query, React Router, GSAP, Recharts |
| Backend | Django, Django REST Framework |
| Auth | JWT via `djangorestframework-simplejwt` |
| Database | PostgreSQL |
| AI | FastAPI AI microservice, Gemini API, mock fallback |
| Async | Celery + Redis |
| Email | Mock mode or Gmail SMTP |
| PDF | ReportLab |
| API Docs | drf-spectacular Swagger/OpenAPI |
| DevOps | Docker, Docker Compose, GitHub Actions |

## Project Structure

```text
buildflow-crm/
├── backend/                 # Django REST API
├── frontend/                # React CRM frontend + landing page
├── ai-service/              # FastAPI AI microservice
├── docker-compose.yml       # Full local stack
├── NAVIGATION_GRAPH.md      # Codebase navigation graph
├── DEPLOY_DOCKER.md         # Docker deployment guide
└── PROJECT_SETUP.md         # Manual local setup guide
```

For code navigation, start with [NAVIGATION_GRAPH.md](NAVIGATION_GRAPH.md).

## Quick Start With Docker

Requires Docker Desktop.

```powershell
cd "E:\CRM project"
docker compose build
docker compose up
```

Open:

- Frontend: <http://localhost:5173>
- Backend API: <http://localhost:8000>
- Swagger docs: <http://localhost:8000/api/docs/>
- OpenAPI schema: <http://localhost:8000/api/schema/>
- FastAPI AI health: <http://localhost:8010/health>

Docker starts:

- PostgreSQL
- Redis
- Django backend
- Celery worker
- FastAPI AI service
- React/Nginx frontend

## Manual Local Setup

Use [PROJECT_SETUP.md](PROJECT_SETUP.md) for PostgreSQL, `.env`, backend, and frontend setup.

Short version:

```powershell
cd "E:\CRM project\backend"
.\venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

```powershell
cd "E:\CRM project\frontend"
npm install
npm run dev
```

## Demo Users

All demo users use:

```text
BuildFlow@123
```

| Role | Email |
| --- | --- |
| Admin | admin@buildflow.test |
| Admin | opsadmin@buildflow.test |
| Manager | manager@buildflow.test |
| Manager | westmanager@buildflow.test |
| Sales Executive | sales@buildflow.test |
| Sales Executive | rahul@buildflow.test |
| Sales Executive | amit@buildflow.test |
| Viewer | viewer@buildflow.test |

## Important Environment Variables

Backend:

```env
SECRET_KEY=
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173

DB_ENGINE=postgres
DB_NAME=buildflow_crm
DB_USER=buildflow_user
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=5432

AI_MODE=mock
AI_SERVICE_URL=http://localhost:8010
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
AI_DAILY_LIMIT=10

EMAIL_MODE=mock
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
DEFAULT_FROM_EMAIL=

CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0
```

Safe defaults:

- `AI_MODE=mock`
- `EMAIL_MODE=mock`

Use real Gemini/Gmail only in private deployments.

## API Documentation

Run the backend, then open:

```text
http://localhost:8000/api/docs/
```

Main API groups:

- `/api/auth/`
- `/api/users/`
- `/api/leads/`
- `/api/leads/import-file/`
- `/api/ai/`
- `/api/proposals/`
- `/api/communications/emails/`
- `/api/meetings/`
- `/api/clients/`
- `/api/dashboard/`

## Testing

Backend:

```powershell
cd backend
python manage.py check
pytest
```

Frontend:

```powershell
cd frontend
npm run build
```

Current verified status:

```text
Backend check: passed
Pytest: 7 passed
Frontend build: passed
Docker compose config: valid
Docker compose build: passed
```

## GitHub Actions

CI workflows live in `.github/workflows/`:

- `backend-ci.yml`
- `frontend-ci.yml`
- `docker-ci.yml`

They run backend checks/tests, frontend build, and Docker build validation.

## Deployment

See [DEPLOY_DOCKER.md](DEPLOY_DOCKER.md).

Recommended portfolio deployment:

- Frontend: Render/Vercel/Railway
- Backend: Render/Railway Docker service
- Database: PostgreSQL
- Redis: managed Redis
- Celery: background worker service
- AI service: separate Docker web service

## Notes

- WhatsApp direct sending is intentionally not implemented in V1.
- WhatsApp copy generation is included as copy-ready text.
- Public demos should keep email and AI in safe/mock or limited mode.
- The architecture is a modular monolith plus a small AI microservice, which keeps the main app simple while still showing service separation.
