#!/usr/bin/env bash
set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

echo "=== [1/5] Activating Virtual Environment & Checking Gunicorn ==="
source venv/bin/activate
pip install --quiet gunicorn==22.0.0

echo "=== [2/5] Verifying 32-Bit Rust Extension (proe_nique_engine) ==="
if ! python3 -c "import proe_nique_engine" 2>/dev/null; then
    echo "Building Rust extension with CARGO_BUILD_JOBS=1..."
    cd "$PROJECT_ROOT/rust_engine"
    CARGO_BUILD_JOBS=1 maturin develop --release
    cd "$PROJECT_ROOT"
else
    echo "proe_nique_engine already compiled and active."
fi

echo "=== [3/5] Compiling Lightweight TypeScript SPA & Plugins ==="
cd "$PROJECT_ROOT/frontend"
npx tsc
cd "$PROJECT_ROOT"

echo "=== [4/5] Applying SQLite Migrations & WhiteNoise Static Compression ==="
cd "$PROJECT_ROOT/backend"
export DJANGO_DEBUG="False"
export DJANGO_SECRET_KEY="${DJANGO_SECRET_KEY:-$(python3 -c 'import secrets; print(secrets.token_urlsafe(48))')}"
export DJANGO_ALLOWED_HOSTS="${DJANGO_ALLOWED_HOSTS:-*}"

python manage.py migrate --noinput
python manage.py collectstatic --noinput --clear

echo "=== [5/5] Starting Low-RAM Gunicorn Server (1 Worker x 4 Threads) ==="
echo "Serving proe-nique inc on http://0.0.0 (Ctrl+C to stop)"
exec gunicorn config.wsgi:application \
    --bind 0.0.0.0:8000 \
    --worker-class gthread \
    --workers 1 \
    --threads 4 \
    --max-requests 500 \
    --max-requests-jitter 50 \
    --timeout 30 \
    --access-logfile -
