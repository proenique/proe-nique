import { fetchServices, ServiceItem } from '../api.js';
import { mountProeCalc } from '../plugins/proe-calc.js';

function renderServiceCard(s: ServiceItem): string {
    const isSoon = s.status === "COMING SOON";
    const priceLabel = s.starting_usd ? `From $${s.starting_usd} USD` : "Waitlist Open";
    const actionHref = isSoon ? "#mobile-waitlist-box" : `/quote?service=${s.id}`;
    const actionAttrs = isSoon ? "" : "data-link";
    const actionLabel = isSoon ? "Claim Beta Pass ↓" : "Get Rust Quote →";

    return `
        <article class="card ${isSoon ? 'card-soon' : ''}">
            <div>
                <div class="card-top">
                    <span>${s.code}</span>
                    <span class="status-tag ${isSoon ? 'status-soon' : ''}">${s.status}</span>
                </div>
                <h3>${s.title}</h3>
                <p>${s.tagline}</p>
                <ul class="deliverables">
                    ${s.deliverables.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
            <div class="card-footer">
                <span>${priceLabel}</span>
                <a href="${actionHref}" ${actionAttrs} style="color: var(--accent-terracotta); text-decoration: none; font-weight: bold;">
                    ${actionLabel}
                </a>
            </div>
        </article>
    `;
}

export async function renderHomeView(container: HTMLElement): Promise<void> {
    container.innerHTML = `
        <section class="hero">
            <div class="hero-kicker">// SOUTHERN AFRICAN SOFTWARE & UNIVERSAL WEB PLUGINS</div>
            <h1>Built Lean. Engineered Uniquely. Ready for Any Network.</h1>
            <p>
                <strong>proe-nique inc</strong> crafts high-speed custom web applications, technical SEO, 
                and IT architecture—powered by plug-and-play universal widgets (Currency Calculators, 
                Low-Data Chat, Regional Calendars) that snap into any platform we build.
            </p>
            <div class="cta-group">
                <a href="#proe-calc-mount" class="btn btn-primary">Use Live Currency Plugin ↓</a>
                <a href="/services" data-link class="btn btn-secondary">Packages & Inquiry</a>
            </div>
        </section>

        <section>
            <div class="section-header">
                <h2>Core Engineering Pillars</h2>
                <span class="mono-meta">SADC READY • LOW BANDWIDTH</span>
            </div>
            <div id="services-grid" class="grid-2">
                <p class="mono-meta">Loading service matrix...</p>
            </div>
        </section>

        <section id="proe-calc-mount" class="plugin-slot"></section>

        <section id="mobile-waitlist-box" class="plugin-slot" style="border-style: dashed;">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// PNQ-04 COMING SOON • PRIORITY ACCESS</span>
                    <h3>Cross-Platform Mobile Development Waitlist</h3>
                </div>
                <span class="status-tag status-soon">BETA PASSES OPEN</span>
            </div>
            <p style="color: var(--text-muted); margin-bottom: 1.25rem; font-size: 0.95rem;">
                Reserve early partner access for our offline-first Android & iOS builds with EcoCash, InnBucks, Paynow, and Ozow integration hooks.
            </p>
            <form id="mwaitlist-form" class="pcalc-grid" style="margin-bottom: 1rem;">
                <div class="pcalc-field">
                    <label for="mw-name">Full Name / Startup</label>
                    <input type="text" id="mw-name" placeholder="e.g. Chiedza K." required>
                </div>
                <div class="pcalc-field">
                    <label for="mw-email">Email Address</label>
                    <input type="email" id="mw-email" placeholder="you@company.co.zw" required>
                </div>
                <div class="pcalc-field">
                    <label for="mw-country">SADC Country</label>
                    <select id="mw-country">
                        <option value="Zimbabwe">Zimbabwe</option>
                        <option value="South Africa">South Africa</option>
                        <option value="Botswana">Botswana</option>
                        <option value="Zambia">Zambia</option>
                        <option value="Namibia">Namibia</option>
                        <option value="Mozambique">Mozambique</option>
                        <option value="Malawi">Malawi</option>
                    </select>
                </div>
                <div class="pcalc-field" style="justify-content: flex-end;">
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Issue Beta Pass</button>
                </div>
            </form>
            <div id="mwaitlist-result" class="mono-meta"></div>
        </section>
    `;

    await mountProeCalc('proe-calc-mount');

    const wForm = document.getElementById('mwaitlist-form') as HTMLFormElement;
    const wRes = document.getElementById('mwaitlist-result') as HTMLElement;
    wForm.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const payload = {
            full_name: (document.getElementById('mw-name') as HTMLInputElement).value,
            email: (document.getElementById('mw-email') as HTMLInputElement).value,
            country: (document.getElementById('mw-country') as HTMLSelectElement).value,
        };
        try {
            const res = await fetch('/api/waitlist/mobile/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                wRes.innerHTML = `<span style="color: #4ADE80;">✓ ${data.message}</span>`;
                wForm.reset();
            } else {
                wRes.innerHTML = `<span style="color: var(--accent-terracotta);">${data.error}</span>`;
            }
        } catch {
            wRes.innerHTML = `<span style="color: var(--accent-terracotta);">Network error saving waitlist entry.</span>`;
        }
    });

    try {
        const data = await fetchServices();
        const grid = document.getElementById('services-grid');
        if (grid) {
            grid.innerHTML = data.services.map(renderServiceCard).join('');
        }
    } catch {
        const grid = document.getElementById('services-grid');
        if (grid) {
            grid.innerHTML = `<p style="color: var(--accent-terracotta);">Failed to load catalog. Check Django API.</p>`;
        }
    }
}
