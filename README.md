# proe-nique inc — Southern African Software & Universal Web Plugins

**proe-nique inc** is a lean, high-resilience software engineering platform and universal web-widget ecosystem built for Southern African (SADC) businesses and networks. Designed to run comfortably on low-resource hardware (including 32-bit Linux systems with 3GB RAM/Swap) while delivering sub-50KB, 3G/4G-friendly web experiences.

---

## Architecture Stack

* **Backend:** Django 5.0 + Django REST Framework + WhiteNoise (serves compressed static assets directly with zero Node runtime server).
* **Frontend:** Zero-bundler TypeScript SPA (`typescript@5.8.3` pure-JS compiler targeting `ES2022`) styled with custom *Savanna Brutalism* CSS variables.
* **Native Compute Engine:** Rust (`cargo 1.78.0`) compiled as a native Python extension via `PyO3 0.21.2` + `maturin` (`proe_nique_engine`).
* **Database:** SQLite3 with Django Admin operations dashboard and one-click CSV exports.

---

## Project Structure

```text
proe-nique/
├── backend/
│   ├── api/                 # Models, Admin, CORS middleware & REST endpoints
│   ├── config/              # Django settings, WSGI & URL routing
│   ├── static_dist/         # Compiled TypeScript output (served by WhiteNoise)
│   ├── templates/           # SPA shell & custom Admin stats bar
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── plugins/         # Proe-Calc, Proe-Chronos, Proe-Pulse & proe-core.js
│   │   ├── views/           # Home, Services, Rust Quote Engine & SEO Grader
│   │   ├── api.ts           # Typed API client
│   │   └── main.ts          # Client-side router & embed snippet enhancer
│   ├── styles/main.css      # Zero-framework Savanna Brutalism stylesheet
│   └── tsconfig.json
├── rust_engine/
│   ├── Cargo.toml           # Single-codegen-unit release profile for 32-bit safety
│   └── src/lib.rs           # Quote matrix, FNV-1a hashing & HTML/3G SEO analyzer
├── deploy.sh                # Low-RAM production build & Gunicorn launcher
├── requirements.txt
└── README.md
```

---

## Core Features & Modules

### 1. Rust Native Engine (`proe_nique_engine`)
* **`calculate_project_quote`:** Computes engineering hours, complexity tiers, timeline urgency multipliers, 3G/offline-first sync overhead, SADC currency conversions (**USD, ZWG, ZAR, BWP, ZMW, MWK, NAD, MZN**), Zimbabwe/SADC VAT, 40/35/25% milestone splits, and deterministic `PNQ-` reference hashes.
* **`analyze_html_seo`:** Parses raw webpage HTML in Rust to grade mobile SEO tags, image `alt` coverage, `<script>` bloat, payload size (KB), and estimated SADC 3G load times.

### 2. Universal SADC Web Plugins (`Proe-Core`)
Embeddable on any external website via a single `<script>` tag (`proe-core.js`):
```html
<script src="http://127.0.0" data-plugin="calc" data-theme="dark"></script>
```
* **`Proe-Calc` (`data-plugin="calc"`):** Live SADC multi-currency converter and VAT calculator (supports Zimbabwe's 15% & 15.5% VAT, add/extract modes, custom rate overrides, and offline `localStorage` caching).
* **`Proe-Chronos` (`data-plugin="chronos"`):** Appointment scheduler synced to **CAT / SAST (UTC+2)** with automatic SADC public holiday blocking.
* **`Proe-Pulse` (`data-plugin="pulse"`):** Low-bandwidth support chat that queues messages locally during network drops and flushes automatically when signal returns.

### 3. Client Operations & Admin (`/admin/`)
* **Lock In Quote & Printable Receipt:** Clients can lock quotes to their email and export a clean browser-printable estimate sheet.
* **Reference Verification (`/quote`):** Instant SQLite lookup for `PNQ-` quotes, `CHR-` bookings, and `INQ-` inquiries.
* **Django Admin Console:** Live USD pipeline & booking stats bar plus one-click CSV export actions.

---

## Quick Start (32-Bit Linux Safe)

### 1. Python & Rust Extension Setup
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cd rust_engine
CARGO_BUILD_JOBS=1 maturin develop --release
cd ..
```

### 2. Frontend TypeScript Compilation
*(Pinned to `typescript@5.8.3` for full `linux-ia32` compatibility)*
```bash
cd frontend
npm install --save-dev typescript@5.8.3
npx tsc
cd ..
```

### 3. Database Migration & Development Server
```bash
cd backend
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 0.0.0.0:8000
```

### 4. Production Mode (Low-RAM Gunicorn + WhiteNoise)
```bash
./deploy.sh
```

### 5. Run a Backup & Optional Daily Cron Job
```bash
./backup_db.sh
```

### 6. Automate daily at 02:00 CAT (crontab -e):
```bash
gunzip -c backups/proe_nique_YYYYMMDD_HHMMSS.sqlite3.gz > backend/db.sqlite3

```