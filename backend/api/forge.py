import io
import json
import zipfile
import proe_nique_engine

def build_client_blueprint_files(
    project_name: str,
    project_slug: str,
    domain: str,
    plugins: list[str],
    theme: str = "dark",
    proe_hub_url: str = "https://proe-nique.co.zw",
) -> tuple[str, dict[str, str]]:
    """
    Generates a complete, genuine proe-nique inc starter repository (Django 5 + DRF + WhiteNoise,
    Zero-Bundler TypeScript, Rust PyO3) pre-signed with a cryptographic PNQ-SIG origin token.
    """
    signature = proe_nique_engine.sign_client_origin(project_slug, domain)
    rust_crate = project_slug.replace("-", "_") + "_engine"

    manifest = {
        "generator": "proe-nique inc Proe-Forge v1.0",
        "project_name": project_name,
        "project_slug": project_slug,
        "domain": domain,
        "origin_signature": signature,
        "enabled_plugins": plugins,
        "theme": theme,
        "proe_hub_url": proe_hub_url,
    }

    files: dict[str, str] = {}

    # 1. Genuine Proe-Nique Origin Manifest
    files["proe.manifest.json"] = json.dumps(manifest, indent=2)

    # 2. Requirements & Deploy Script
    files["requirements.txt"] = (
        "Django==5.0.8\n"
        "djangorestframework==3.15.2\n"
        "whitenoise==6.7.0\n"
        "maturin==1.7.0\n"
        "gunicorn==22.0.0\n"
    )

    files["deploy.sh"] = f"""#!/usr/bin/env bash
set -e
source venv/bin/activate
cd rust_engine && CARGO_BUILD_JOBS=1 maturin develop --release && cd ..
cd frontend && npx tsc && cd ..
cd backend && python manage.py migrate --noinput && python manage.py collectstatic --noinput
exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --worker-class gthread --workers 1 --threads 4
"""

    # 3. Rust Engine Crate
    files["rust_engine/Cargo.toml"] = f"""[package]
name = "{rust_crate}"
version = "0.1.0"
edition = "2021"

[lib]
name = "{rust_crate}"
crate-type = ["cdylib"]

[dependencies]
pyo3 = {{ version = "0.21.2", features = ["extension-module"] }}

[profile.release]
codegen-units = 1
lto = "thin"
opt-level = "s"
strip = true
"""

    files["rust_engine/src/lib.rs"] = f"""use pyo3::prelude::*;

#[pyfunction]
fn verify_genuine_build() -> PyResult<String> {{
    Ok("GENUINE PROE-NIQUE BUILD | SIG: {signature}".to_string())
}}

#[pymodule]
fn {rust_crate}(m: &Bound<'_, PyModule>) -> PyResult<()> {{
    m.add_function(wrap_pyfunction!(verify_genuine_build, m)?)?;
    Ok(())
}}
"""

    # 4. Django Backend + WhiteNoise + Signed Plugin Proxy
    files["backend/config/settings.py"] = f"""from pathlib import Path
import json

BASE_DIR = Path(__file__).resolve().parent.parent
PROE_MANIFEST = json.loads((BASE_DIR.parent / 'proe.manifest.json').read_text())

SECRET_KEY = 'change-me-in-production-{project_slug}'
DEBUG = True
ALLOWED_HOSTS = ['*']

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'whitenoise.runserver_nostatic',
    'django.contrib.staticfiles',
    'rest_framework',
    'app',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
]

ROOT_URLCONF = 'config.urls'
TEMPLATES = [{{
    'BACKEND': 'django.template.backends.django.DjangoTemplates',
    'DIRS': [BASE_DIR / 'templates'],
    'APP_DIRS': True,
    'OPTIONS': {{'context_processors': [
        'django.template.context_processors.request',
        'django.contrib.auth.context_processors.auth',
        'django.contrib.messages.context_processors.messages',
    ]}},
}}]

DATABASES = {{'default': {{'ENGINE': 'django.db.backends.sqlite3', 'NAME': BASE_DIR / 'db.sqlite3'}}}}
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_DIRS = [BASE_DIR / 'static_dist', BASE_DIR.parent / 'frontend' / 'styles']
"""

    files["backend/config/urls.py"] = """from django.contrib import admin
from django.urls import path, re_path
from django.views.generic import TemplateView
from app.views import site_manifest

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/manifest/', site_manifest),
    re_path(r'^(?!api/|static/|admin).*$', TemplateView.as_view(template_name='index.html')),
]
"""

    files["backend/app/views.py"] = """from django.conf import settings
from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(['GET'])
def site_manifest(request):
    return Response(settings.PROE_MANIFEST)
"""

    plugin_tags = "\n    ".join(
        f'<script src="{proe_hub_url}/static/js/plugins/proe-core.js" '
        f'data-plugin="{p}" data-theme="{theme}" '
        f'data-slug="{project_slug}" data-domain="{domain}" data-sig="{signature}"></script>'
        for p in plugins
    )

    files["backend/templates/index.html"] = f"""{{% load static %}}
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{project_name} | Powered by proe-nique inc</title>
    <link rel="stylesheet" href="{{% static 'main.css' %}}">
</head>
<body>
    <main class="wrap">
        <header>
            <h1>{project_name}</h1>
            <small>Genuine proe-nique inc Build • Signature: {signature}</small>
        </header>
        <section id="app"></section>
        <section class="proe-plugins">
            {plugin_tags}
        </section>
    </main>
    <script type="module" src="{{% static 'js/main.js' %}}"></script>
</body>
</html>
"""

    # 5. Zero-Bundler TypeScript Frontend
    files["frontend/package.json"] = json.dumps({
        "name": project_slug,
        "private": True,
        "devDependencies": {"typescript": "5.8.3"}
    }, indent=2)

    files["frontend/tsconfig.json"] = json.dumps({
        "compilerOptions": {
            "target": "ES2022",
            "module": "ES2022",
            "outDir": "../backend/static_dist/js",
            "rootDir": "./src",
            "strict": True
        },
        "include": ["src/**/*"]
    }, indent=2)

    files["frontend/src/main.ts"] = f"""const app = document.getElementById('app') as HTMLElement;
app.innerHTML = `<p>Welcome to <strong>{project_name}</strong> — Engineered with DRF, TypeScript &amp; Rust by proe-nique inc.</p>`;
"""

    files["frontend/styles/main.css"] = """body { font-family: system-ui, sans-serif; background: #0B0D10; color: #F5F5F1; margin: 0; padding: 2rem; }
.wrap { max-width: 960px; margin: 0 auto; }
header { border-bottom: 2px solid #2B3340; padding-bottom: 1rem; margin-bottom: 1.5rem; }
small { color: #EAB340; font-family: monospace; }
"""

    files["README.md"] = f"""# {project_name} ({domain})
Generated by **proe-nique inc Proe-Forge**.
- **Origin Signature:** `{signature}`
- **Enabled Universal Plugins:** `{", ".join(plugins)}`
"""

    return signature, files


def package_blueprint_zip(project_slug: str, files: dict[str, str]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for rel_path, content in files.items():
            zf.writestr(f"{project_slug}/{rel_path}", content)
    return buf.getvalue()
