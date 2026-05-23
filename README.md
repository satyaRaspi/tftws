# Truflux Configurable Website

A Railway-ready Node.js + Python website inspired by the Truflux Technologies positioning. The frontend is React/Vite. The backend is FastAPI with JSON-driven content and SQLite lead capture.

## What is configurable

Edit this file to update the website without touching React code:

```txt
backend/data/site_config.json
```

You can update:
- Logo path and brand name
- Navigation menu
- Hero title and CTAs
- Solution cards
- Delivery approach steps
- Whitepaper cards
- Lead form labels
- Footer contact details

## Run locally on Mac

```bash
cd truflux-configurable-site
cd frontend && npm install && npm run build
cd ../backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Open:

```txt
http://localhost:8000
```

## Deploy on Railway

1. Push this folder to GitHub.
2. Create a new Railway project from the GitHub repo.
3. Railway will use the Dockerfile automatically.
4. Add environment variables in Railway:

```txt
ADMIN_KEY=your-secure-admin-key
DATABASE_PATH=data/leads.db
SITE_CONFIG_PATH=data/site_config.json
CORS_ORIGINS=*
```

5. Deploy.

## View captured leads

After deployment, open:

```txt
https://your-railway-domain/api/leads?admin_key=your-secure-admin-key
```

## Version

Current version: `1.0.1`

Version is tracked in:

```txt
VERSION
package.json
frontend/package.json
backend/data/site_config.json
```

Version API:

```txt
/api/version
```

When you make a release, update `VERSION` first and keep the same value in the package files and `site_config.json`.

## Notes

- SQLite is suitable for a simple landing page and lead capture.
- For production-grade CRM workflows, replace SQLite with PostgreSQL and add email notifications.
- Replace `frontend/public/logo.png` with the official Truflux logo file when available.
