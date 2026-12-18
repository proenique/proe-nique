#!/usr/bin/env bash
set -e
source venv/bin/activate
cd rust_engine && CARGO_BUILD_JOBS=1 maturin develop --release && cd ..
cd frontend && npx tsc && cd ..
cd backend && python manage.py migrate --noinput && python manage.py collectstatic --noinput
exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --worker-class gthread --workers 1 --threads 4
