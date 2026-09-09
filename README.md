# OneHub

OneHub is a service platform that brings customer-facing web and AI experiences
together behind a Django REST API.

## Architecture

The system architecture, component boundaries, request flow, and implementation
status are documented in [docs/architecture.md](docs/architecture.md).

## Repository layout

- [backend/](backend/) - Django project and REST API applications.
- [frontend/](frontend/) - React and TypeScript web application.

## Database setup

The backend uses PostgreSQL only. Copy
[backend/.env.example](backend/.env.example) to `backend/.env` and replace the
database values with your PostgreSQL account before running Django:

```powershell
cd backend
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_services
```

SQLite is not used as a fallback. The backend fails fast with a configuration
error when the PostgreSQL settings are missing.