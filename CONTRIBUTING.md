# Contributing

Thanks for your interest in improving this project.

## Licence of contributions

This project is licensed under the **GNU AGPL-3.0-or-later**. By submitting a
contribution you agree that it is licensed under the same terms. Note that the
AGPL's network clause applies: anyone who runs a modified version as a network
service must offer its source to users of that service.

## Getting set up

Requirements: **Python 3.12+** and **Node.js 20+**.

```bash
# Backend
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env             # set GROQ_API_KEY, or use DJANGO_DEBUG=1
python manage.py migrate
python manage.py runserver

# Frontend (in a second terminal)
cd frontend
npm install
cp .env.example .env
npm run dev
```

## The exact commands CI runs

CI (`.github/workflows/ci.yml`) runs the commands below. Run them locally
before opening a pull request — if they pass here, they pass there.

### Backend

```bash
cd backend

# 1. Lint (fails the build below 9.0/10)
# DJANGO_DEBUG=1 is required: pylint-django imports the settings module, which
# deliberately refuses to load in production mode without real secrets.
DJANGO_DEBUG=1 pylint CorrectionAPP GrammerCorrection manage.py --fail-under=9.0

# 2. Tests (same reason)
DJANGO_DEBUG=1 python manage.py test --verbosity=2

# 3. Django deployment configuration check
DJANGO_DEBUG=0 \
DJANGO_SECRET_KEY=ci0only0placeholder0not0a0real0secret0key0abcdefgh \
DJANGO_ALLOWED_HOSTS=example.com \
DJANGO_CORS_ALLOWED_ORIGINS=https://example.com \
GROQ_API_KEY=ci-placeholder \
python manage.py check --deploy --fail-level WARNING

# 4. Dependency vulnerability audit
pip-audit --requirement requirements.txt
```

On Windows PowerShell the inline `NAME=value` prefix is not supported. Set
the variables with `$env:NAME = "value"` on their own line first, for example
`$env:DJANGO_DEBUG = "1"` before steps 1 and 2.

A `DJANGO_DEBUG=1` prefix wins over any value in your `.env` file, because
`load_dotenv()` does not override variables already present in the
environment.

### Frontend

```bash
cd frontend

# 1. Lint
npm run lint

# 2. Production build
npm run build

# 3. Dependency vulnerability audit
npm audit --audit-level=high
```

## Coding conventions

**Python**

- Views stay thin. Business logic belongs in `CorrectionAPP/services/`, and
  request validation belongs in `serializers.py`.
- Never catch bare `Exception` to return a plausible default. Catch the
  specific exception and raise a domain error from
  `services/exceptions.py` so the view can return an honest status code.
- Do not rename the `GrammerCorrection` or `CorrectionAPP` packages. The
  spellings are load-bearing — see the comment in `backend/pyproject.toml`.
- Keep line length at or under 100 characters.

**JavaScript / React**

- Components over roughly 150 lines should be split into focused
  single-purpose components.
- Stateful logic goes in a hook under `src/hooks/`; components stay
  presentational.
- Repeated literals belong in `src/constants/`.
- `===` is enforced, and `console.log` is a lint error (`console.warn` and
  `console.error` are allowed).

## Pull requests

- Keep changes focused; one concern per pull request.
- Add or update tests for behaviour changes.
- Update `README.md` when you change configuration, endpoints, or setup steps.
- Never commit a `.env` file, real API keys, private IP addresses, internal
  hostnames, or user data.

## Reporting security issues

Do not open a public issue. Follow [SECURITY.md](SECURITY.md).
