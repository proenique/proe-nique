import { renderHomeView } from './views/home.js';
import { renderServicesView } from './views/services.js';
import { renderQuoteView } from './views/quote.js';
import { renderSeoView } from './views/seo.js';
import { mountProeCalc } from './plugins/proe-calc.js';
import { mountProeChronos } from './plugins/proe-chronos.js';
import { mountProePulse } from './plugins/proe-pulse.js';

const app = document.getElementById('app') as HTMLElement;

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
    } else if (path === '/plugins') {
        app.innerHTML = `
            <div class="section-header">
                <h2>Proe-Core Universal Plugin Ecosystem</h2>
                <button type="button" id="plugin-theme-toggle" class="btn btn-secondary" style="padding: 0.45rem 0.9rem; font-size: 0.8rem;">
                    Preview on Light Client Site
                </button>
            </div>
            <p style="color: var(--text-muted); max-width: 740px;">
                Every web application built by <strong>proe-nique inc</strong> comes ready to snap in our universal SADC widgets—zero third-party SaaS lock-in, sub-50KB footprint, and offline resilience.
            </p>
            <div id="plugins-sandbox-container">
                <div id="proe-calc-mount" class="plugin-slot"></div>
                <div id="proe-chronos-mount" class="plugin-slot"></div>
                <div id="proe-pulse-mount" class="plugin-slot"></div>
            </div>
        `;
        await Promise.all([
            mountProeCalc('proe-calc-mount'),
            mountProeChronos('proe-chronos-mount'),
            mountProePulse('proe-pulse-mount')
        ]);

        const themeBtn = document.getElementById('plugin-theme-toggle') as HTMLButtonElement;
        const sandbox = document.getElementById('plugins-sandbox-container') as HTMLElement;
        let lightPreview = false;
        themeBtn.addEventListener('click', () => {
            lightPreview = !lightPreview;
            if (lightPreview) {
                sandbox.style.setProperty('--bg-slate', '#F4F4F0');
                sandbox.style.setProperty('--bg-obsidian', '#FFFFFF');
                sandbox.style.setProperty('--text-chalk', '#111827');
                sandbox.style.setProperty('--text-muted', '#4B5563');
                sandbox.style.setProperty('--border-hard', '#D1D5DB');
                themeBtn.textContent = 'Preview on Dark Client Site';
            } else {
                sandbox.removeAttribute('style');
                themeBtn.textContent = 'Preview on Light Client Site';
            }
        });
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
