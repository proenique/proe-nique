# proe-nique inc — Southern African Software & Universal Web Plugins

**proe-nique inc** is a lean, offline-resilient software engineering platform and universal web-widget ecosystem built for Southern African (SADC) businesses and networks. Engineered to run smoothly on low-resource hardware (including 32-bit Linux systems with 3GB RAM/Swap) while delivering sub-50KB, installable Progressive Web App (PWA) performance.

---

## Architecture Stack

* **Backend:** Django 5.0 + Django REST Framework + WhiteNoise (serves pre-compressed static assets and CORS headers with zero Node runtime server).
* **Frontend:** Zero-bundler TypeScript SPA (`typescript@5.8.3` pure-JS compiler targeting `ES2022`) styled with custom *Savanna Brutalism* CSS variables + Offline Service Worker (`/sw.js`).
* **Native Compute Engine:** Rust (`cargo 1.78.0`) compiled as a native Python extension via `PyO3 0.21.2` + `maturin` (`proe_nique_engine`).
* **Database:** SQLite3 with Django Admin operations dashboard, live USD pipeline stats bar, CSV exports, and automated hot-backup rotation (`backup_db.sh`).

---

## Project Structure

```text
proe-nique/
├── backend/
│   ├── api/                 # Models, Admin, CORS middleware & REST endpoints
│   ├── config/              # Django settings, WSGI & URL routing
│   ├── static_dist/         # Compiled TypeScript output & PWA manifest/icons
│   ├── templates/           # SPA shell, Service Worker (sw.js) & Admin stats bar
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── plugins/         # Proe-Calc, Proe-Pay, Proe-Fiscal, Proe-Chronos, Proe-Pulse & proe-core.js
│   │   ├── views/           # Home, Services, Rust Quote Engine & SEO Grader
│   │   ├── api.ts           # Typed API client
│   │   └── main.ts          # Client-side router, PWA installer & External Site Simulator
│   ├── styles/main.css      # Zero-framework Savanna Brutalism stylesheet
│   └── tsconfig.json
├── rust_engine/
│   ├── Cargo.toml           # Single-codegen-unit release profile for 32-bit safety
│   └── src/lib.rs           # Quote matrix, SEO/3G scanner & Proe-Guard key signer
├── deploy.sh                # Low-RAM production build & Gunicorn launcher
├── backup_db.sh             # Safe online SQLite hot-backup & 14-day rotation script
├── requirements.txt
└── README.md
```

---

## Core Features & Modules

### 1. Rust Native Engine (`proe_nique_engine`)
* **`calculate_project_quote`:** Computes engineering hours, complexity tiers, timeline urgency multipliers, 3G/offline-first sync overhead, SADC currency conversions (**USD, ZWG, ZAR, BWP, ZMW, MWK, NAD, MZN**), Zimbabwe/SADC VAT, 40/35/25% milestone splits, and deterministic `PNQ-` reference hashes.
* **`analyze_html_seo`:** Parses raw webpage HTML in Rust to grade mobile SEO tags, image `alt` coverage, `<script>` bloat, payload size (KB), and estimated SADC 3G load times.
* **`generate_plugin_license_key` & `verify_plugin_license_key` (`Proe-Guard`):** Signs and verifies `PNQ-LIVE-` domain API keys in microseconds using keyed FNV-1a hashing.

### 2. Five Universal SADC Web Plugins (`Proe-Core`)
Embeddable on any external website via a single `<script>` tag (`proe-core.js`) with `data-theme="dark"` or `data-theme="light"`:
```html
<script src="http://127.0.0" data-plugin="calc" data-theme="dark"></script>
```
* **`Proe-Calc` (`data-plugin="calc"`):** Live SADC multi-currency converter and VAT calculator (supports Zimbabwe's 15% & 15.5% ZIMRA VAT, add/extract modes, custom rate overrides, and offline `localStorage` caching).
* **`Proe-Pay` (`data-plugin="pay"`):** SADC mobile money & EFT checkout widget supporting **EcoCash (`*151#`), InnBucks, OneMoney (`*111#`), ZIPIT/ZimSwitch, and Regional Bank EFT**, logging `PAY-` reconciliation references into SQLite.
* **`Proe-Fiscal` (`data-plugin="fiscal"`):** Multi-currency SADC tax invoice & receipt builder with line items, 15%/15.5% VAT calculation, verification hash stamping, and zero-server browser PDF printing.
* **`Proe-Chronos` (`data-plugin="chronos"`):** Appointment scheduler synced to **CAT / SAST (UTC+2)** with automatic SADC public holiday blocking across Zimbabwe, South Africa, Botswana, and Zambia.
* **`Proe-Pulse` (`data-plugin="pulse"`):** Low-bandwidth support chat that queues messages locally during 3G/4G drops and flushes automatically when signal returns.

### 3. Progressive Web App (PWA) & Client Operations
* **Installable PWA & Zero-Data Offline Mode:** Includes `manifest.json`, vector app icon, one-click **Install App** prompt, and `/sw.js` Service Worker caching core views, scripts, and SADC rates for offline access.
* **Live External Client Site Simulator (`/plugins`):** Isolated `<iframe>` sandbox previewing `proe-core.js` running standalone on a third-party client site in Dark or Light mode.
* **Quote Locking, Printable Receipts & Reference Lookup (`/quote`):** Clients can lock quotes to their email, export printable estimate sheets, and verify saved `PNQ-`, `CHR-`, or `INQ-` codes anytime.
* **Django Admin Console (`/admin/`):** Live USD pipeline & booking metrics bar, payment reconciliation status toggles, `Proe-Guard` domain license tracking, and one-click CSV export actions.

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

### 4. Production Mode & SQLite Backups
```bash
./deploy.sh      # Compiles TS, runs collectstatic & starts 1-worker low-RAM Gunicorn
./backup_db.sh   # Creates a gzipped hot-snapshot in backups/ and rotates >14d files
```
