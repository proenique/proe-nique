interface QuoteResponse {
    quote_ref: string;
    engine: string;
    estimated_hours: number;
    recommended_weeks: number;
    urgency_multiplier: number;
    currency: string;
    symbol: string;
    net_usd: number;
    net_local: number;
    vat_local: number;
    gross_local: number;
    milestone_deposit_40: number;
    milestone_staging_35: number;
    milestone_handover_25: number;
    saved_for_email?: string;
}

function openPrintableReceipt(q: QuoteResponse, serviceLabel: string, modules: number, plugins: number, weeks: number, clientEmail: string): void {
    const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const issuedDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    const printWin = window.open('', '_blank', 'width=820,height=900');
    if (!printWin) {
        alert('Please allow pop-ups in your browser to open the printable quote receipt.');
        return;
    }

    printWin.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Quote Receipt ${q.quote_ref} — proe-nique inc</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111827; margin: 0; padding: 32px; background: #fff; }
  .sheet { max-width: 740px; margin: 0 auto; border: 2px solid #111827; padding: 28px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111827; padding-bottom: 16px; margin-bottom: 20px; }
  .brand { font-family: monospace; font-size: 20px; font-weight: 800; letter-spacing: 0.05em; }
  .tag { background: #111827; color: #EAB340; font-family: monospace; font-size: 11px; padding: 3px 8px; display: inline-block; margin-top: 4px; }
  .meta { text-align: right; font-family: monospace; font-size: 12px; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 14px; }
  th, td { border: 1px solid #D1D5DB; padding: 10px 12px; text-align: left; }
  th { background: #F3F4F6; font-family: monospace; font-size: 12px; text-transform: uppercase; }
  .num { text-align: right; font-family: monospace; font-variant-numeric: tabular-nums; }
  .total-row td { background: #111827; color: #FFFFFF; font-weight: 700; font-size: 15px; }
  .milestones { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 18px; }
  .ms-box { border: 1px solid #111827; padding: 10px; font-family: monospace; font-size: 12px; }
  .ms-box strong { display: block; font-size: 14px; margin-top: 4px; color: #D95D39; }
  .footer-note { margin-top: 24px; padding-top: 12px; border-top: 1px dashed #9CA3AF; font-size: 12px; color: #4B5563; display: flex; justify-content: space-between; }
  @media print { .no-print { display: none; } body { padding: 0; } .sheet { border: none; } }
</style>
</head>
<body>
  <div class="no-print" style="max-width:740px; margin:0 auto 14px; text-align:right;">
    <button onclick="window.print()" style="background:#E05A36; color:#fff; border:none; padding:10px 18px; font-family:monospace; font-weight:700; cursor:pointer;">
      Print / Save as PDF
    </button>
  </div>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">■ PROE-NIQUE INC</div>
        <div class="tag">SOUTHERN AFRICA (SADC) SOFTWARE & PLUGINS</div>
        <div style="font-size:12px; color:#4B5563; margin-top:6px;">Gweru / Harare • Zimbabwe</div>
      </div>
      <div class="meta">
        <div><strong>OFFICIAL ESTIMATE</strong></div>
        <div>REF: <strong>${q.quote_ref}</strong></div>
        <div>DATE: ${issuedDate}</div>
        <div>CLIENT: ${clientEmail || 'Walk-in / Unclaimed'}</div>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Scope & Engineering Item</th>
          <th>Specification</th>
          <th class="num">Amount (${q.currency})</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${serviceLabel}</strong></td>
          <td>${modules} Core Modules • ${plugins} Proe-Core Plugins</td>
          <td class="num">${q.symbol} ${fmt(q.net_local)}</td>
        </tr>
        <tr>
          <td>Engineering Effort & Timeline</td>
          <td>${q.estimated_hours} hrs • ${weeks} Weeks (Urgency ${q.urgency_multiplier}x)</td>
          <td class="num">Included</td>
        </tr>
        <tr>
          <td>Regional Tax / VAT</td>
          <td>Applied per SADC / ZIMRA configuration</td>
          <td class="num">${q.symbol} ${fmt(q.vat_local)}</td>
        </tr>
        <tr class="total-row">
          <td colspan="2">TOTAL ESTIMATED INVESTMENT (USD Base: $${fmt(q.net_usd)})</td>
          <td class="num">${q.symbol} ${fmt(q.gross_local)}</td>
        </tr>
      </tbody>
    </table>
    <div style="font-family:monospace; font-size:12px; font-weight:700; margin-top:16px;">PAYMENT MILESTONE SCHEDULE</div>
    <div class="milestones">
      <div class="ms-box">1. KICKOFF DEPOSIT (40%)<strong>${q.symbol} ${fmt(q.milestone_deposit_40)}</strong></div>
      <div class="ms-box">2. STAGING BETA (35%)<strong>${q.symbol} ${fmt(q.milestone_staging_35)}</strong></div>
      <div class="ms-box">3. FINAL HANDOVER (25%)<strong>${q.symbol} ${fmt(q.milestone_handover_25)}</strong></div>
    </div>
    <div class="footer-note">
      <span>Computed by ${q.engine}</span>
      <span>Verify anytime at /quote using ${q.quote_ref}</span>
    </div>
  </div>
</body>
</html>`);
    printWin.document.close();
}

export async function renderQuoteView(container: HTMLElement): Promise<void> {
    const params = new URLSearchParams(window.location.search);
    const preselectedService = params.get('service') || 'web-apps';

    container.innerHTML = `
        <div class="section-header">
            <h2>Rust Multi-Variable Project Quote Engine</h2>
            <span class="mono-meta">CORE: PYO3 NATIVE EXTENSION</span>
        </div>
        <p style="color: var(--text-muted); max-width: 740px; margin-bottom: 1.5rem;">
            Configure your software scope, universal Proe-Core plugins, delivery speed, and SADC currency. 
            Our native Rust engine calculates engineering hours, urgency risk, Zimbabwe/SADC VAT, and milestone splits in real time.
        </p>

        <div class="plugin-slot" style="margin-top: 0;">
            <div class="pcalc-grid">
                <div class="pcalc-field">
                    <label for="q-service">Service Pillar</label>
                    <select id="q-service">
                        <option value="web-apps" ${preselectedService === 'web-apps' ? 'selected' : ''}>PNQ-01: Custom Web Application</option>
                        <option value="it-consulting" ${preselectedService === 'it-consulting' ? 'selected' : ''}>PNQ-02: IT Systems Consulting</option>
                        <option value="seo-audits" ${preselectedService === 'seo-audits' ? 'selected' : ''}>PNQ-03: Technical SEO & Speed</option>
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="q-modules">Pages / Core Modules</label>
                    <input type="number" id="q-modules" value="5" min="1" max="50">
                </div>

                <div class="pcalc-field">
                    <label for="q-plugins">Universal Plugins (Calc, Chat, Cal)</label>
                    <input type="number" id="q-plugins" value="2" min="0" max="10">
                </div>

                <div class="pcalc-field">
                    <label for="q-tier">Architecture Complexity</label>
                    <select id="q-tier">
                        <option value="1">Tier 1 — Standard Lean (1.0x)</option>
                        <option value="2" selected>Tier 2 — Advanced Custom Logic (1.35x)</option>
                        <option value="3">Tier 3 — High-Load Enterprise (1.85x)</option>
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="q-weeks">Target Delivery (Weeks)</label>
                    <input type="number" id="q-weeks" value="4" min="1" max="52">
                </div>

                <div class="pcalc-field">
                    <label for="q-currency">Billing Currency</label>
                    <select id="q-currency">
                        <option value="USD">USD — US Dollar ($)</option>
                        <option value="ZWG">ZWG — Zimbabwe Gold (ZiG)</option>
                        <option value="ZAR">ZAR — South African Rand (R)</option>
                        <option value="BWP">BWP — Botswana Pula (P)</option>
                        <option value="ZMW">ZMW — Zambian Kwacha (ZK)</option>
                        <option value="MWK">MWK — Malawian Kwacha (MK)</option>
                        <option value="NAD">NAD — Namibian Dollar (N$)</option>
                        <option value="MZN">MZN — Mozambican Metical (MT)</option>
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="q-vat">VAT / Tax Regime</label>
                    <select id="q-vat">
                        <option value="0.15" selected>Zimbabwe Standard VAT (15%)</option>
                        <option value="0.155">Zimbabwe ZIMRA 2026 VAT (15.5%)</option>
                        <option value="0.16">Zambia / Mozambique VAT (16%)</option>
                        <option value="0.14">Botswana VAT (14%)</option>
                        <option value="0.00">Export / Zero-Rated (0%)</option>
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="q-offline">3G / Offline-First Resilience</label>
                    <select id="q-offline">
                        <option value="true" selected>Enabled (+12% Sync Engineering)</option>
                        <option value="false">Standard Online Only</option>
                    </select>
                </div>
            </div>

            <div id="q-results-box" class="pcalc-results">
                <p class="mono-meta">Computing Rust matrix...</p>
            </div>

            <form id="q-lock-form" style="border-top: 1px dashed var(--border-hard); padding-top: 1.25rem; display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
                <input 
                    type="email" 
                    id="q-client-email" 
                    placeholder="Enter your email to lock in this quote & request kickoff..." 
                    style="flex: 1; min-width: 240px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.75rem; font-family: var(--font-mono);"
                    required
                >
                <button type="submit" class="btn btn-primary" id="q-lock-btn">Lock In Quote</button>
                <button type="button" class="btn btn-secondary" id="q-print-btn">Print / Save Quote Receipt</button>
            </form>
            <div id="q-lock-status" class="mono-meta" style="margin-top: 0.75rem;"></div>
        </div>

        <section class="plugin-slot">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// CLIENT RECORD VERIFICATION</span>
                    <h3>Retrieve Saved Quote, Booking, or Inquiry</h3>
                </div>
                <span class="status-tag">SQLITE LOOKUP</span>
            </div>
            <form id="ref-lookup-form" style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                <input 
                    type="text" 
                    id="ref-code-input" 
                    placeholder="Paste code: PNQ-..., CHR-..., or INQ-..." 
                    style="flex: 1; min-width: 240px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.75rem; font-family: var(--font-mono); text-transform: uppercase;"
                    required
                >
                <button type="submit" class="btn btn-secondary">Verify Record</button>
            </form>
            <div id="ref-lookup-result" style="margin-top: 1rem;"></div>
        </section>
    `;

    const ids = ['q-service', 'q-modules', 'q-plugins', 'q-tier', 'q-weeks', 'q-currency', 'q-vat', 'q-offline'];
    const resultsBox = document.getElementById('q-results-box') as HTMLElement;
    const lockForm = document.getElementById('q-lock-form') as HTMLFormElement;
    const emailInput = document.getElementById('q-client-email') as HTMLInputElement;
    const lockBtn = document.getElementById('q-lock-btn') as HTMLButtonElement;
    const printBtn = document.getElementById('q-print-btn') as HTMLButtonElement;
    const lockStatus = document.getElementById('q-lock-status') as HTMLElement;

    let latestQuote: QuoteResponse | null = null;

    function buildPayload(clientEmail = '') {
        return {
            service_type: (document.getElementById('q-service') as HTMLSelectElement).value,
            modules_count: parseInt((document.getElementById('q-modules') as HTMLInputElement).value) || 1,
            plugins_count: parseInt((document.getElementById('q-plugins') as HTMLInputElement).value) || 0,
            complexity_tier: parseInt((document.getElementById('q-tier') as HTMLSelectElement).value) || 1,
            delivery_weeks: parseInt((document.getElementById('q-weeks') as HTMLInputElement).value) || 1,
            currency_code: (document.getElementById('q-currency') as HTMLSelectElement).value,
            vat_rate: parseFloat((document.getElementById('q-vat') as HTMLSelectElement).value) || 0,
            offline_resilience: (document.getElementById('q-offline') as HTMLSelectElement).value === 'true',
            client_email: clientEmail
        };
    }

    async function runRustMatrix(clientEmail = ''): Promise<QuoteResponse | null> {
        const payload = buildPayload(clientEmail);
        try {
            const res = await fetch('/api/quote/calculate/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data: QuoteResponse = await res.json();
            latestQuote = data;
            const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

            resultsBox.innerHTML = `
                <div class="pcalc-stat">
                    <span>QUOTE HASH & ENGINE</span>
                    <strong style="font-size: 1.05rem; color: var(--accent-gold);">${data.quote_ref}</strong>
                    <small class="mono-meta" style="display:block; margin-top:4px;">${data.estimated_hours} hrs • Urgency ${data.urgency_multiplier}x</small>
                </div>
                <div class="pcalc-stat">
                    <span>NET + VAT (${data.currency})</span>
                    <strong style="font-size: 1.05rem;">${data.symbol} ${fmt(data.net_local)} + ${data.symbol} ${fmt(data.vat_local)}</strong>
                    <small class="mono-meta" style="display:block; margin-top:4px;">Base USD: $${fmt(data.net_usd)}</small>
                </div>
                <div class="pcalc-stat pcalc-total">
                    <span>TOTAL PROJECT QUOTE</span>
                    <strong>${data.symbol} ${fmt(data.gross_local)}</strong>
                    <small class="mono-meta" style="display:block; margin-top:4px;">
                        40% Start: ${data.symbol}${fmt(data.milestone_deposit_40)} | 35% Beta: ${data.symbol}${fmt(data.milestone_staging_35)} | 25% Final: ${data.symbol}${fmt(data.milestone_handover_25)}
                    </small>
                </div>
            `;
            return data;
        } catch {
            resultsBox.innerHTML = `<p style="color: var(--accent-terracotta);">Error communicating with Rust engine.</p>`;
            return null;
        }
    }

    ids.forEach(id => {
        const el = document.getElementById(id);
        el?.addEventListener('input', () => { lockStatus.innerHTML = ''; runRustMatrix(); });
        el?.addEventListener('change', () => { lockStatus.innerHTML = ''; runRustMatrix(); });
    });

    printBtn.addEventListener('click', () => {
        if (!latestQuote) return;
        const serviceSelect = document.getElementById('q-service') as HTMLSelectElement;
        const serviceLabel = serviceSelect.options[serviceSelect.selectedIndex]?.text || serviceSelect.value;
        const modules = parseInt((document.getElementById('q-modules') as HTMLInputElement).value) || 1;
        const plugins = parseInt((document.getElementById('q-plugins') as HTMLInputElement).value) || 0;
        const weeks = parseInt((document.getElementById('q-weeks') as HTMLInputElement).value) || 1;
        const email = emailInput.value.trim() || latestQuote.saved_for_email || '';
        openPrintableReceipt(latestQuote, serviceLabel, modules, plugins, weeks, email);
    });

    lockForm.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const email = emailInput.value.trim();
        if (!email) return;

        lockBtn.disabled = true;
        lockBtn.textContent = 'Locking Quote...';

        const savedQuote = await runRustMatrix(email);
        if (savedQuote && savedQuote.saved_for_email) {
            lockStatus.innerHTML = `<span style="color: #4ADE80;">✓ Quote <strong>${savedQuote.quote_ref}</strong> locked & saved for <strong>${savedQuote.saved_for_email}</strong>. Click "Print / Save Quote Receipt" to export your copy.</span>`;
        } else {
            lockStatus.innerHTML = `<span style="color: var(--accent-terracotta);">Could not save quote. Please check your connection.</span>`;
        }

        lockBtn.disabled = false;
        lockBtn.textContent = 'Lock In Quote';
    });

    const lookupForm = document.getElementById('ref-lookup-form') as HTMLFormElement;
    const lookupInput = document.getElementById('ref-code-input') as HTMLInputElement;
    const lookupResult = document.getElementById('ref-lookup-result') as HTMLElement;

    lookupForm.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const code = lookupInput.value.trim().toUpperCase();
        if (!code) return;
        lookupResult.innerHTML = `<span class="mono-meta">Searching SQLite ledger...</span>`;

        try {
            const res = await fetch(`/api/lookup/?code=${encodeURIComponent(code)}`);
            const data = await res.json();
            if (!res.ok) {
                lookupResult.innerHTML = `<span style="color: var(--accent-terracotta); font-family: var(--font-mono);">${data.error}</span>`;
                return;
            }
            lookupResult.innerHTML = `
                <div class="pcalc-results" style="margin-bottom: 0;">
                    <div class="pcalc-stat">
                        <span>${data.type} • ${data.ref}</span>
                        <strong style="font-size: 1rem;">${data.summary}</strong>
                    </div>
                    <div class="pcalc-stat">
                        <span>VALUE / SCHEDULE</span>
                        <strong style="font-size: 1rem; color: var(--accent-gold);">${data.amount}</strong>
                    </div>
                    <div class="pcalc-stat">
                        <span>DETAILS (${data.created_at})</span>
                        <strong style="font-size: 0.9rem;">${data.meta}</strong>
                    </div>
                </div>
            `;
        } catch {
            lookupResult.innerHTML = `<span style="color: var(--accent-terracotta);">Network error verifying record.</span>`;
        }
    });

    await runRustMatrix();
}
