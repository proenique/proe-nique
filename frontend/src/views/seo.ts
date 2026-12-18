interface SeoAuditReport {
    url: string;
    engine: string;
    score: number;
    grade: string;
    title: string;
    payload_kb: number;
    est_3g_load_sec: number;
    h1_count: number;
    script_count: number;
    img_total: number;
    img_missing_alt: number;
    has_meta_description: boolean;
    has_mobile_viewport: boolean;
    recommendations: string[];
}

export function renderSeoView(container: HTMLElement): void {
    container.innerHTML = `
        <div class="section-header">
            <h2>Rust Technical SEO & 3G Bandwidth Grader</h2>
            <span class="mono-meta">ENGINE: PROE_NIQUE_ENGINE::SEO</span>
        </div>
        <p style="color: var(--text-muted); max-width: 740px; margin-bottom: 1.5rem;">
            Test any website's raw HTML weight, estimated Southern African 3G mobile load speed, 
            script bloat, and technical SEO tags—parsed natively in Rust.
        </p>

        <div class="plugin-slot" style="margin-top: 0;">
            <form id="seo-form" style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.5rem;">
                <input 
                    type="text" 
                    id="seo-url-input" 
                    placeholder="Enter URL (e.g., https://example.co.zw or http://127.0.0.1:8000)" 
                    value="https://example.com"
                    style="flex: 1; min-width: 260px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.75rem; font-family: var(--font-mono);"
                    required
                >
                <button type="submit" class="btn btn-primary" id="seo-submit-btn">Run Rust Audit</button>
            </form>

            <div id="seo-results">
                <p class="mono-meta">Enter a URL above and click "Run Rust Audit" to inspect DOM weight & SEO health.</p>
            </div>
        </div>
    `;

    const form = document.getElementById('seo-form') as HTMLFormElement;
    const input = document.getElementById('seo-url-input') as HTMLInputElement;
    const btn = document.getElementById('seo-submit-btn') as HTMLButtonElement;
    const results = document.getElementById('seo-results') as HTMLElement;

    form.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        btn.disabled = true;
        btn.textContent = 'Scanning in Rust...';
        results.innerHTML = `<p class="mono-meta">Fetching HTML & executing Rust tag parser...</p>`;

        try {
            const res = await fetch('/api/seo/audit/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: input.value })
            });
            const data = await res.json();

            if (!res.ok) {
                results.innerHTML = `<p style="color: var(--accent-terracotta); font-family: var(--font-mono);">${data.error || 'Audit failed.'}</p>`;
                return;
            }

            const report = data as SeoAuditReport;
            const scoreColor = report.score >= 85 ? '#4ADE80' : report.score >= 60 ? 'var(--accent-gold)' : 'var(--accent-terracotta)';

            results.innerHTML = `
                <div class="pcalc-results">
                    <div class="pcalc-stat">
                        <span>OVERALL GRADE</span>
                        <strong style="color: ${scoreColor};">${report.score}/100 — ${report.grade}</strong>
                        <small class="mono-meta" style="display:block; margin-top:4px;">Title: ${report.title}</small>
                    </div>
                    <div class="pcalc-stat">
                        <span>PAYLOAD & 3G SPEED</span>
                        <strong>${report.payload_kb} KB (~${report.est_3g_load_sec}s on 3G)</strong>
                        <small class="mono-meta" style="display:block; margin-top:4px;">Scripts: ${report.script_count} • H1s: ${report.h1_count}</small>
                    </div>
                    <div class="pcalc-stat">
                        <span>MOBILE & MEDIA</span>
                        <strong>${report.img_total - report.img_missing_alt}/${report.img_total} Images w/ Alt</strong>
                        <small class="mono-meta" style="display:block; margin-top:4px;">
                            Viewport: ${report.has_mobile_viewport ? 'YES' : 'NO'} • Meta Desc: ${report.has_meta_description ? 'YES' : 'NO'}
                        </small>
                    </div>
                </div>

                <div style="background: var(--bg-obsidian); border: 1px solid var(--border-hard); padding: 1.25rem;">
                    <div class="mono-meta" style="margin-bottom: 0.75rem;">// RUST ENGINE DIAGNOSTICS & ACTION ITEMS</div>
                    <ul class="deliverables" style="margin-bottom: 0;">
                        ${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            `;
        } catch {
            results.innerHTML = `<p style="color: var(--accent-terracotta);">Network error reaching Django backend.</p>`;
        } finally {
            btn.disabled = false;
            btn.textContent = 'Run Rust Audit';
        }
    });
}

