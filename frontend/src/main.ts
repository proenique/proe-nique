import { renderForgeView } from './views/forge.js';
import { renderHomeView } from './views/home.js';
import { renderServicesView } from './views/services.js';
import { renderQuoteView } from './views/quote.js';
import { renderSeoView } from './views/seo.js';
import { mountProeCalc } from './plugins/proe-calc.js';
import { mountProePay } from './plugins/proe-pay.js';
import { mountProeFiscal } from './plugins/proe-fiscal.js';
import { mountProeChronos } from './plugins/proe-chronos.js';
import { mountProePulse } from './plugins/proe-pulse.js';

const app = document.getElementById('app') as HTMLElement;

// Register PWA Service Worker for Zero-Data Offline Resilience
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

// Handle Android / Desktop "Install App" prompt
let deferredPrompt: any = null;
const installBtn = document.getElementById('pwa-install-btn') as HTMLButtonElement | null;

window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.style.display = 'inline-flex';
});

installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.style.display = 'none';
});

function enhanceEmbedBars(): void {
    document.querySelectorAll('.pcalc-embed-bar').forEach(bar => {
        if (bar.querySelector('.copy-snippet-btn')) return;
        const codeEl = bar.querySelector('code');
        if (!codeEl) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'copy-snippet-btn';
        btn.textContent = 'Copy Embed Code';
        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(codeEl.textContent || '');
                btn.textContent = '✓ Copied!';
                setTimeout(() => { btn.textContent = 'Copy Embed Code'; }, 1800);
            } catch {
                btn.textContent = 'Select & Ctrl+C';
            }
        });
        bar.appendChild(btn);
    });
}

function buildSimulatorSrcdoc(origin: string, plugin: string, theme: string): string {
    const isLight = theme === 'light';
    const pageBg = isLight ? '#F3F4F6' : '#090B0E';
    const textCol = isLight ? '#1F2937' : '#E5E7EB';
    const navBg = isLight ? '#FFFFFF' : '#11161D';
    const borderCol = isLight ? '#E5E7EB' : '#1F2937';

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  body { margin: 0; font-family: system-ui, sans-serif; background: ${pageBg}; color: ${textCol}; }
  .mock-nav { background: ${navBg}; border-bottom: 1px solid ${borderCol}; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; }
  .mock-wrap { max-width: 820px; margin: 20px auto; padding: 0 16px; }
  .mock-banner { padding: 14px 16px; border: 1px dashed ${borderCol}; margin-bottom: 14px; font-size: 0.88rem; }
</style>
</head>
<body>
  <div class="mock-nav">
    <strong>MIDLANDS SOLAR & HARDWARE (CLIENT SITE)</strong>
    <span style="font-size:0.78rem; opacity:0.75;">External Host • ${theme.toUpperCase()} MODE</span>
  </div>
  <div class="mock-wrap">
    <div class="mock-banner">
      Simulated third-party website running <code>proe-core.js</code> standalone via a single <code>&lt;script&gt;</code> tag:
    </div>
    <script src="${origin}/static/js/plugins/proe-core.js" data-plugin="${plugin}" data-theme="${theme}"></script>
  </div>
</body>
</html>`;
}

async function router(): Promise<void> {
    const path = window.location.pathname;

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === path);
    });

    if (path === '/') {
        await renderHomeView(app);
    } else if (path === '/services') {
        renderServicesView(app);
    } else if (path === '/quote') {
        await renderQuoteView(app);
    } else if (path === '/seo') {
        renderSeoView(app);
    } else if (path === '/forge') {
        renderForgeView(app);
    } else if (path === '/plugins') {
        const origin = window.location.origin;
        app.innerHTML = `
            <div class="section-header">
                <h2>Proe-Core Universal Plugin Ecosystem</h2>
                <span class="mono-meta">5 ACTIVE MODULES • RUST KEY GUARDED</span>
            </div>
            <p style="color: var(--text-muted); max-width: 740px;">
                Every web application built by <strong>proe-nique inc</strong> comes ready to snap in our universal SADC widgets—zero third-party SaaS lock-in, sub-50KB footprint, and offline resilience.
            </p>

            <section class="plugin-slot" style="border-top-color: #4ADE80;">
                <div class="pcalc-header">
                    <div>
                        <span class="mono-meta">// PROE-GUARD DOMAIN LICENSING (RUST ENGINE)</span>
                        <h3>Generate Free SADC Plugin API Key</h3>
                    </div>
                    <span class="status-tag">RUST HMAC-FNV SIGNER</span>
                </div>
                <form id="pguard-form" class="pcalc-grid" style="margin-bottom: 1rem;">
                    <div class="pcalc-field">
                        <label for="pg-domain">Your Website Domain</label>
                        <input type="text" id="pg-domain" placeholder="e.g. myshop.co.zw" required>
                    </div>
                    <div class="pcalc-field">
                        <label for="pg-email">Owner Email</label>
                        <input type="email" id="pg-email" placeholder="owner@myshop.co.zw" required>
                    </div>
                    <div class="pcalc-field">
                        <label for="pg-tier">License Tier</label>
                        <select id="pg-tier">
                            <option value="FREE_SADC" selected>FREE_SADC (Starter Tier)</option>
                            <option value="PRO_BUSINESS">PRO_BUSINESS (Multi-Widget)</option>
                        </select>
                    </div>
                    <div class="pcalc-field" style="justify-content: flex-end;">
                        <button type="submit" class="btn btn-primary" style="width: 100%;">Sign Domain Key in Rust</button>
                    </div>
                </form>
                <div id="pguard-result" class="mono-meta"></div>
            </section>

            <section class="plugin-slot" style="border-top-color: var(--accent-terracotta);">
                <div class="pcalc-header">
                    <div>
                        <span class="mono-meta">// LIVE EXTERNAL CLIENT SITE SIMULATOR</span>
                        <h3>Test <code>proe-core.js</code> Running Standalone</h3>
                    </div>
                    <span class="status-tag">ISOLATED IFRAME SANDBOX</span>
                </div>

                <div class="pcalc-grid" style="margin-bottom: 1rem;">
                    <div class="pcalc-field">
                        <label for="sim-plugin">Select Universal Plugin</label>
                        <select id="sim-plugin">
                            <option value="calc" selected>Proe-Calc (SADC Currency & 15% VAT)</option>
                            <option value="pay">Proe-Pay (EcoCash / InnBucks / ZIPIT)</option>
                            <option value="fiscal">Proe-Fiscal (Tax Invoice & Receipt Builder)</option>
                            <option value="chronos">Proe-Chronos (CAT/SAST Booking Calendar)</option>
                            <option value="pulse">Proe-Pulse (Low-Bandwidth Support Chat)</option>
                        </select>
                    </div>
                    <div class="pcalc-field">
                        <label for="sim-theme">Client Website Theme</label>
                        <select id="sim-theme">
                            <option value="dark" selected>Dark Mode Client Site</option>
                            <option value="light">Light Mode Client Site</option>
                        </select>
                    </div>
                </div>

                <div class="pcalc-embed-bar" style="margin-bottom: 1rem;">
                    <code id="sim-snippet-code">&lt;script src="${origin}/static/js/plugins/proe-core.js" data-plugin="calc" data-theme="dark"&gt;&lt;/script&gt;</code>
                </div>

                <iframe id="sim-iframe" title="External Client Site Simulator" style="width: 100%; height: 460px; border: 2px solid var(--border-hard); background: #090B0E;"></iframe>
            </section>

            <div id="plugins-sandbox-container">
                <div id="proe-calc-mount" class="plugin-slot"></div>
                <div id="proe-pay-mount" class="plugin-slot"></div>
                <div id="proe-fiscal-mount" class="plugin-slot"></div>
                <div id="proe-chronos-mount" class="plugin-slot"></div>
                <div id="proe-pulse-mount" class="plugin-slot"></div>
            </div>
        `;

        const pgForm = document.getElementById('pguard-form') as HTMLFormElement;
        const pgRes = document.getElementById('pguard-result') as HTMLElement;
        pgForm.addEventListener('submit', async (e: Event) => {
            e.preventDefault();
            const payload = {
                domain: (document.getElementById('pg-domain') as HTMLInputElement).value,
                client_email: (document.getElementById('pg-email') as HTMLInputElement).value,
                tier: (document.getElementById('pg-tier') as HTMLSelectElement).value,
            };
            const res = await fetch('/api/guard/issue/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                pgRes.innerHTML = `<span style="color:#4ADE80;">✓ Key Issued for <strong>${data.domain}</strong>: <code>${data.api_key}</code></span>`;
            } else {
                pgRes.innerHTML = `<span style="color:var(--accent-terracotta);">${data.error}</span>`;
            }
        });

        const simPlugin = document.getElementById('sim-plugin') as HTMLSelectElement;
        const simTheme = document.getElementById('sim-theme') as HTMLSelectElement;
        const simCode = document.getElementById('sim-snippet-code') as HTMLElement;
        const simIframe = document.getElementById('sim-iframe') as HTMLIFrameElement;

        const refreshSimulator = () => {
            const p = simPlugin.value;
            const t = simTheme.value;
            simCode.textContent = `<script src="${origin}/static/js/plugins/proe-core.js" data-plugin="${p}" data-theme="${t}"></script>`;
            simIframe.srcdoc = buildSimulatorSrcdoc(origin, p, t);
        };

        simPlugin.addEventListener('change', refreshSimulator);
        simTheme.addEventListener('change', refreshSimulator);
        refreshSimulator();

        mountProePay('proe-pay-mount');
        mountProeFiscal('proe-fiscal-mount');
        await Promise.all([
            mountProeCalc('proe-calc-mount'),
            mountProeChronos('proe-chronos-mount'),
            mountProePulse('proe-pulse-mount')
        ]);
    } else {
        app.innerHTML = `<h2>404 — Route Not Found</h2><a href="/" data-link class="btn btn-primary">Return Home</a>`;
    }

    enhanceEmbedBars();
}

document.addEventListener('click', (e: MouseEvent) => {
    const target = (e.target as HTMLElement).closest('[data-link]') as HTMLAnchorElement | null;
    if (target) {
        e.preventDefault();
        window.history.pushState({}, '', target.href);
        router();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});

window.addEventListener('popstate', router);
router();
