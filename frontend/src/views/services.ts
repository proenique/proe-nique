export function renderServicesView(container: HTMLElement): void {
    container.innerHTML = `
        <div class="section-header">
            <h2>Services, Packages & Direct Inquiry</h2>
            <span class="mono-meta">TRANSPARENT SADC PRICING</span>
        </div>
        <p style="color: var(--text-muted); max-width: 760px; margin-bottom: 2rem;">
            Every solution built by <strong>proe-nique inc</strong> is engineered for speed, low mobile data usage, 
            and zero vendor lock-in. Choose a pillar below to launch a custom Rust quote or send us a direct inquiry.
        </p>

        <div class="grid-2" style="margin-bottom: 3rem;">
            <article class="card">
                <div>
                    <div class="card-top">
                        <span>PNQ-01 • WEB ENGINEERING</span>
                        <span class="status-tag">POPULAR</span>
                    </div>
                    <h3>Custom Web Applications</h3>
                    <p>Full-stack Django 5 + Rust + TypeScript web apps built to load under 50KB on 3G/4G networks.</p>
                    <ul class="deliverables">
                        <li><strong>Starter Site (From $450):</strong> Up to 5 pages, SEO schema, 1 universal plugin.</li>
                        <li><strong>Business Portal (From $950):</strong> Custom database, Admin console, SADC currency & booking plugins.</li>
                        <li><strong>Enterprise Engine (Custom):</strong> Rust compute modules, offline-first sync & API integrations.</li>
                    </ul>
                </div>
                <div class="card-footer">
                    <span>Turnaround: 1–4 Weeks</span>
                    <a href="/quote?service=web-apps" data-link class="btn btn-primary" style="padding: 0.45rem 0.9rem; font-size: 0.8rem;">Configure Web App →</a>
                </div>
            </article>

            <article class="card">
                <div>
                    <div class="card-top">
                        <span>PNQ-02 • INFRASTRUCTURE</span>
                        <span class="status-tag">ACTIVE</span>
                    </div>
                    <h3>IT Systems & Linux Consulting</h3>
                    <p>Keep existing office hardware fast and secure without expensive cloud over-provisioning.</p>
                    <ul class="deliverables">
                        <li><strong>Linux Server Hardening (From $120):</strong> Firewall, SSH, WhiteNoise & low-RAM tuning.</li>
                        <li><strong>Legacy Hardware Revival:</strong> Optimizing 32-bit/64-bit machines for POS & local servers.</li>
                        <li><strong>Resilient Backups:</strong> Automated SQLite/PostgreSQL snapshots & network routing.</li>
                    </ul>
                </div>
                <div class="card-footer">
                    <span>Turnaround: 2–5 Days</span>
                    <a href="/quote?service=it-consulting" data-link class="btn btn-primary" style="padding: 0.45rem 0.9rem; font-size: 0.8rem;">Configure Consulting →</a>
                </div>
            </article>

            <article class="card">
                <div>
                    <div class="card-top">
                        <span>PNQ-03 • SEARCH & SPEED</span>
                        <span class="status-tag">ACTIVE</span>
                    </div>
                    <h3>Technical SEO & Speed Engineering</h3>
                    <p>Win local SADC search traffic by fixing heavy pages that bounce mobile visitors.</p>
                    <ul class="deliverables">
                        <li><strong>DOM & Asset Compression (From $180):</strong> Strip bloated JS bundles and heavy images.</li>
                        <li><strong>Regional Schema & Indexing:</strong> Rank across Zimbabwe, South Africa, Botswana & Zambia.</li>
                        <li><strong>Live Rust Diagnostics:</strong> Test any URL immediately on our <a href="/seo" data-link style="color: var(--accent-gold);">SEO Grader</a>.</li>
                    </ul>
                </div>
                <div class="card-footer">
                    <span>Turnaround: 3–7 Days</span>
                    <a href="/quote?service=seo-audits" data-link class="btn btn-primary" style="padding: 0.45rem 0.9rem; font-size: 0.8rem;">Configure SEO →</a>
                </div>
            </article>

            <article class="card card-soon">
                <div>
                    <div class="card-top">
                        <span>PNQ-04 • MOBILE APPS</span>
                        <span class="status-tag status-soon">COMING SOON</span>
                    </div>
                    <h3>Cross-Platform Mobile Development</h3>
                    <p>Offline-first Android & iOS applications tailored for Southern African commerce.</p>
                    <ul class="deliverables">
                        <li><strong>Local-First Storage:</strong> Works seamlessly during network blackouts.</li>
                        <li><strong>Regional Payments:</strong> EcoCash, InnBucks, Paynow, and Ozow ready.</li>
                        <li><strong>Priority Partner Access:</strong> Reserve your spot on the <a href="/#mobile-waitlist-box" style="color: var(--accent-gold);">Home Waitlist</a>.</li>
                    </ul>
                </div>
                <div class="card-footer">
                    <span>Launching Soon</span>
                    <a href="/#mobile-waitlist-box" style="color: var(--accent-gold); text-decoration: none; font-weight: bold;">Join Waitlist →</a>
                </div>
            </article>
        </div>

        <section class="plugin-slot" style="margin-top: 0;">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// DIRECT PROJECT OR WHATSAPP CALLBACK</span>
                    <h3>Send a Straightforward Inquiry</h3>
                </div>
                <span class="status-tag">GWERU / HARARE DESK</span>
            </div>
            <form id="direct-inquiry-form">
                <div class="pcalc-grid" style="margin-bottom: 1rem;">
                    <div class="pcalc-field">
                        <label for="inq-name">Your Name / Business</label>
                        <input type="text" id="inq-name" placeholder="e.g. Farai N. / Midlands Hardware" required>
                    </div>
                    <div class="pcalc-field">
                        <label for="inq-contact">WhatsApp Number or Email</label>
                        <input type="text" id="inq-contact" placeholder="e.g. +263 77... or farai@company.co.zw" required>
                    </div>
                    <div class="pcalc-field">
                        <label for="inq-service">Service Needed</label>
                        <select id="inq-service">
                            <option value="Custom Web App">Custom Web App</option>
                            <option value="Universal Plugins">Universal Plugins (Calc / Chronos / Pulse)</option>
                            <option value="IT Consulting">IT Systems & Linux Consulting</option>
                            <option value="SEO & Speed">Technical SEO & Speed Audit</option>
                        </select>
                    </div>
                </div>
                <div class="pcalc-field" style="margin-bottom: 1rem;">
                    <label for="inq-msg">Project Details</label>
                    <textarea id="inq-msg" rows="3" placeholder="Tell us briefly what you want to build or fix..." style="background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.75rem; font-family: var(--font-sans); resize: vertical;" required></textarea>
                </div>
                <button type="submit" class="btn btn-primary">Send Inquiry & Get Ticket</button>
            </form>
            <div id="inq-status" class="mono-meta" style="margin-top: 0.85rem;"></div>
        </section>
    `;

    const form = document.getElementById('direct-inquiry-form') as HTMLFormElement;
    const statusEl = document.getElementById('inq-status') as HTMLElement;

    form.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const payload = {
            full_name: (document.getElementById('inq-name') as HTMLInputElement).value,
            contact_info: (document.getElementById('inq-contact') as HTMLInputElement).value,
            service_interest: (document.getElementById('inq-service') as HTMLSelectElement).value,
            message: (document.getElementById('inq-msg') as HTMLTextAreaElement).value,
        };
        try {
            const res = await fetch('/api/inquiry/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                statusEl.innerHTML = `<span style="color: #4ADE80;">✓ ${data.message}</span>`;
                form.reset();
            } else {
                statusEl.innerHTML = `<span style="color: var(--accent-terracotta);">${data.error}</span>`;
            }
        } catch {
            statusEl.innerHTML = `<span style="color: var(--accent-terracotta);">Network error submitting inquiry.</span>`;
        }
    });
}
