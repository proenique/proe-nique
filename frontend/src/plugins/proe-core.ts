/**
 * Proe-Core Universal Plugin Loader v1.0
 * Drop-in single-tag loader for external websites:
 * <script src="https://proe-nique.co.zw" data-plugin="calc" data-theme="dark"></script>
 */

const SCOPED_STYLES = `
.proe-widget-host {
    --bg-obsidian: #0B0D10;
    --bg-slate: #14181F;
    --bg-card: #1A2029;
    --accent-terracotta: #E05A36;
    --accent-gold: #EAB340;
    --text-chalk: #F5F5F1;
    --text-muted: #9CA3AF;
    --border-hard: #2B3340;
    --font-sans: system-ui, -apple-system, sans-serif;
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-family: var(--font-sans);
    background: var(--bg-slate);
    color: var(--text-chalk);
    border: 2px solid var(--border-hard);
    border-top: 4px solid var(--accent-gold);
    padding: 1.5rem;
    margin: 1rem 0;
    box-sizing: border-box;
}
.proe-widget-host[data-theme="light"] {
    --bg-slate: #F8F8F5;
    --bg-obsidian: #FFFFFF;
    --bg-card: #EFEFEA;
    --text-chalk: #111827;
    --text-muted: #4B5563;
    --border-hard: #D1D5DB;
}
.proe-widget-host * { box-sizing: border-box; }
.proe-w-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.25rem; }
.proe-w-kicker { font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-gold); font-weight: 700; }
.proe-w-badge { font-family: var(--font-mono); font-size: 0.72rem; padding: 2px 6px; border: 1px solid var(--accent-terracotta); color: var(--accent-terracotta); }
.proe-w-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 0.9rem; margin-bottom: 1.25rem; }
.proe-w-field { display: flex; flex-direction: column; gap: 0.35rem; }
.proe-w-field label { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; }
.proe-w-field input, .proe-w-field select {
    background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk);
    padding: 0.6rem 0.7rem; font-family: var(--font-mono); font-size: 0.9rem;
}
.proe-w-res {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 0.85rem;
    background: var(--bg-obsidian); border: 2px solid var(--border-hard); padding: 1rem;
}
.proe-w-stat span { display: block; font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); }
.proe-w-stat strong { font-family: var(--font-mono); font-size: 1.2rem; }
.proe-w-btn {
    background: var(--accent-terracotta); color: #fff; border: none; padding: 0.65rem 1.1rem;
    font-family: var(--font-mono); font-weight: 700; cursor: pointer;
}
.proe-w-powered { margin-top: 0.85rem; font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); text-align: right; }
.proe-w-powered a { color: var(--accent-gold); text-decoration: none; }
`;

function injectStyles(): void {
    if (document.getElementById('proe-core-styles')) return;
    const style = document.createElement('style');
    style.id = 'proe-core-styles';
    style.textContent = SCOPED_STYLES;
    document.head.appendChild(style);
}

async function renderRemoteCalc(host: HTMLElement, apiBase: string): Promise<void> {
    let currencies: Record<string, { name: string; symbol: string; rate: number }> = {
        USD: { name: "US Dollar", symbol: "$", rate: 1.0 },
        ZWG: { name: "Zimbabwe Gold", symbol: "ZiG", rate: 26.58 },
        ZAR: { name: "South African Rand", symbol: "R", rate: 17.6 },
        BWP: { name: "Botswana Pula", symbol: "P", rate: 13.55 },
        ZMW: { name: "Zambian Kwacha", symbol: "ZK", rate: 21.68 },
        MWK: { name: "Malawian Kwacha", symbol: "MK", rate: 1734.0 },
        NAD: { name: "Namibian Dollar", symbol: "N$", rate: 17.6 },
        MZN: { name: "Mozambican Metical", symbol: "MT", rate: 63.9 }
    };
    let taxes = [
        { label: "Zimbabwe VAT (15%)", rate: 0.15 },
        { label: "ZIMRA 2026 VAT (15.5%)", rate: 0.155 },
        { label: "Zambia/Mozambique (16%)", rate: 0.16 },
        { label: "Botswana VAT (14%)", rate: 0.14 },
        { label: "Zero-Rated (0%)", rate: 0.0 }
    ];

    try {
        const res = await fetch(`${apiBase}/api/plugins/calc/rates/`);
        if (res.ok) {
            const data = await res.json();
            currencies = data.currencies;
            taxes = data.tax_presets;
        }
    } catch { /* Use embedded fallback rates */ }

    const keys = Object.keys(currencies);
    host.innerHTML = `
        <div class="proe-w-head">
            <div><div class="proe-w-kicker">// PROE-CALC UNIVERSAL</div><strong>SADC Multi-Currency & VAT Calculator</strong></div>
            <span class="proe-w-badge">PROE-NIQUE INC</span>
        </div>
        <div class="proe-w-grid">
            <div class="proe-w-field"><label>Amount</label><input type="number" class="pc-amt" value="100" step="any"></div>
            <div class="proe-w-field"><label>From</label><select class="pc-from">${keys.map(k => `<option value="${k}" ${k==='USD'?'selected':''}>${k}</option>`).join('')}</select></div>
            <div class="proe-w-field"><label>To</label><select class="pc-to">${keys.map(k => `<option value="${k}" ${k==='ZWG'?'selected':''}>${k}</option>`).join('')}</select></div>
            <div class="proe-w-field"><label>VAT Rule</label><select class="pc-vat">${taxes.map(t => `<option value="${t.rate}">${t.label}</option>`).join('')}</select></div>
        </div>
        <div class="proe-w-res pc-out"></div>
        <div class="proe-w-powered">Powered by <a href="${apiBase}" target="_blank">proe-nique inc</a></div>
    `;

    const amt = host.querySelector('.pc-amt') as HTMLInputElement;
    const from = host.querySelector('.pc-from') as HTMLSelectElement;
    const to = host.querySelector('.pc-to') as HTMLSelectElement;
    const vat = host.querySelector('.pc-vat') as HTMLSelectElement;
    const out = host.querySelector('.pc-out') as HTMLElement;

    const update = () => {
        const val = parseFloat(amt.value) || 0;
        const cFrom = currencies[from.value];
        const cTo = currencies[to.value];
        const vRate = parseFloat(vat.value) || 0;
        const net = (val / cFrom.rate) * cTo.rate;
        const tax = net * vRate;
        const gross = net + tax;
        const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        out.innerHTML = `
            <div class="proe-w-stat"><span>NET (${to.value})</span><strong>${cTo.symbol} ${fmt(net)}</strong></div>
            <div class="proe-w-stat"><span>VAT (${(vRate*100).toFixed(1)}%)</span><strong>${cTo.symbol} ${fmt(tax)}</strong></div>
            <div class="proe-w-stat"><span>TOTAL PAYABLE</span><strong style="color:var(--accent-terracotta)">${cTo.symbol} ${fmt(gross)}</strong></div>
        `;
    };
    [amt, from, to, vat].forEach(el => el.addEventListener('input', update));
    update();
}

async function renderRemoteChronos(host: HTMLElement, apiBase: string): Promise<void> {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    host.innerHTML = `
        <div class="proe-w-head">
            <div><div class="proe-w-kicker">// PROE-CHRONOS UNIVERSAL</div><strong>SADC Appointment Scheduler (CAT / SAST)</strong></div>
            <span class="proe-w-badge">UTC+2</span>
        </div>
        <form class="proe-w-grid pchr-form">
            <div class="proe-w-field"><label>Name</label><input type="text" class="pchr-name" placeholder="Your Name" required></div>
            <div class="proe-w-field"><label>Date</label><input type="date" class="pchr-date" value="${tomorrow}" required></div>
            <div class="proe-w-field"><label>Slot</label><select class="pchr-slot"><option>09:00 CAT</option><option>11:00 CAT</option><option>14:00 CAT</option><option>16:00 CAT</option></select></div>
            <div class="proe-w-field" style="justify-content:flex-end;"><button type="submit" class="proe-w-btn">Book Slot</button></div>
        </form>
        <div class="proe-w-res pchr-out" style="grid-template-columns:1fr;"><span style="font-family:var(--font-mono);font-size:0.8rem;">Automatically validates SADC public holidays.</span></div>
        <div class="proe-w-powered">Powered by <a href="${apiBase}" target="_blank">proe-nique inc</a></div>
    `;
    const form = host.querySelector('.pchr-form') as HTMLFormElement;
    const out = host.querySelector('.pchr-out') as HTMLElement;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await fetch(`${apiBase}/api/plugins/chronos/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_name: (host.querySelector('.pchr-name') as HTMLInputElement).value,
                date: (host.querySelector('.pchr-date') as HTMLInputElement).value,
                slot: (host.querySelector('.pchr-slot') as HTMLSelectElement).value,
                topic: "External Site Booking"
            })
        });
        const data = await res.json();
        out.innerHTML = res.ok
            ? `<strong style="color:#4ADE80;font-family:var(--font-mono);">✓ Confirmed Ref ${data.booking_code}: ${data.date} at ${data.slot_cat}</strong>`
            : `<strong style="color:var(--accent-terracotta);font-family:var(--font-mono);">${data.error}</strong>`;
    });
}

async function renderRemotePulse(host: HTMLElement, apiBase: string): Promise<void> {
    host.innerHTML = `
        <div class="proe-w-head">
            <div><div class="proe-w-kicker">// PROE-PULSE UNIVERSAL</div><strong>Low-Bandwidth Direct Support Chat</strong></div>
            <span class="proe-w-badge">OFFLINE-SAFE</span>
        </div>
        <div class="pp-feed" style="background:var(--bg-obsidian);border:2px solid var(--border-hard);padding:0.75rem;height:140px;overflow-y:auto;margin-bottom:0.75rem;font-size:0.85rem;"></div>
        <form class="pp-form" style="display:flex;gap:0.5rem;">
            <input type="text" class="pp-msg" placeholder="Type message..." style="flex:1;background:var(--bg-obsidian);border:2px solid var(--border-hard);color:var(--text-chalk);padding:0.55rem;font-family:var(--font-mono);" required>
            <button type="submit" class="proe-w-btn">Send</button>
        </form>
        <div class="proe-w-powered">Powered by <a href="${apiBase}" target="_blank">proe-nique inc</a></div>
    `;
    const feed = host.querySelector('.pp-feed') as HTMLElement;
    const form = host.querySelector('.pp-form') as HTMLFormElement;
    const input = host.querySelector('.pp-msg') as HTMLInputElement;

    const load = async () => {
        try {
            const res = await fetch(`${apiBase}/api/plugins/pulse/`);
            const data = await res.json();
            feed.innerHTML = (data.messages || []).map((m: { sender: string; text: string; timestamp: string }) =>
                `<div style="margin-bottom:6px;"><strong>${m.sender}</strong> <small style="color:var(--text-muted)">(${m.timestamp})</small>: ${m.text}</div>`
            ).join('');
            feed.scrollTop = feed.scrollHeight;
        } catch { /* Keep existing */ }
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        await fetch(`${apiBase}/api/plugins/pulse/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: `ext-${Date.now()}`, sender: "Web Visitor", text })
        });
        await load();
    });
    await load();
}

(function bootstrapProeCore() {
    injectStyles();
    const currentScript = document.currentScript as HTMLScriptElement | null;
    const scriptUrl = currentScript?.src ? new URL(currentScript.src) : new URL(window.location.href);
    const apiBase = scriptUrl.origin;
    const pluginType = (currentScript?.getAttribute('data-plugin') || 'calc').toLowerCase();
    const theme = (currentScript?.getAttribute('data-theme') || 'dark').toLowerCase();
    const targetSelector = currentScript?.getAttribute('data-target');

    let mountEl: HTMLElement;
    if (targetSelector && document.querySelector(targetSelector)) {
        mountEl = document.querySelector(targetSelector) as HTMLElement;
    } else {
        mountEl = document.createElement('div');
        currentScript?.parentNode?.insertBefore(mountEl, currentScript.nextSibling);
    }

    mountEl.classList.add('proe-widget-host');
    mountEl.setAttribute('data-theme', theme);

    if (pluginType === 'chronos') {
        renderRemoteChronos(mountEl, apiBase);
    } else if (pluginType === 'pulse') {
        renderRemotePulse(mountEl, apiBase);
    } else {
        renderRemoteCalc(mountEl, apiBase);
    }
})();

// Register Proe-Fiscal standalone support for data-plugin="fiscal"
(function registerFiscalStandalone() {
    const scripts = document.querySelectorAll('script[src*="proe-core.js"][data-plugin="fiscal"]');
    scripts.forEach((s) => {
        const host = s.nextElementSibling as HTMLElement | null;
        if (!host || !host.classList.contains('proe-widget-host')) return;
        host.innerHTML = `
            <div class="proe-w-head">
                <div><div class="proe-w-kicker">// PROE-FISCAL UNIVERSAL</div><strong>SADC Quick Tax Invoice Calculator</strong></div>
                <span class="proe-w-badge">15% VAT READY</span>
            </div>
            <div class="proe-w-grid">
                <div class="proe-w-field"><label>Item / Service</label><input type="text" class="pf-s-desc" value="Consulting Services"></div>
                <div class="proe-w-field"><label>Amount (Excl. VAT)</label><input type="number" class="pf-s-amt" value="250" step="any"></div>
                <div class="proe-w-field"><label>Currency</label><select class="pf-s-curr"><option value="USD">USD ($)</option><option value="ZWG">ZWG (ZiG)</option><option value="ZAR">ZAR (R)</option></select></div>
                <div class="proe-w-field"><label>VAT</label><select class="pf-s-vat"><option value="0.15">ZW 15%</option><option value="0.155">ZIMRA 15.5%</option><option value="0">0%</option></select></div>
            </div>
            <div class="proe-w-res pf-s-out"></div>
            <div class="proe-w-powered">Powered by <a href="${new URL((s as HTMLScriptElement).src).origin}" target="_blank">proe-nique inc</a></div>
        `;
        const amt = host.querySelector('.pf-s-amt') as HTMLInputElement;
        const curr = host.querySelector('.pf-s-curr') as HTMLSelectElement;
        const vat = host.querySelector('.pf-s-vat') as HTMLSelectElement;
        const out = host.querySelector('.pf-s-out') as HTMLElement;
        const calc = () => {
            const net = parseFloat(amt.value) || 0;
            const rate = parseFloat(vat.value) || 0;
            const tax = net * rate;
            const tot = net + tax;
            const sym = curr.value === 'ZWG' ? 'ZiG' : curr.value === 'ZAR' ? 'R' : '$';
            out.innerHTML = `
                <div class="proe-w-stat"><span>NET</span><strong>${sym} ${net.toFixed(2)}</strong></div>
                <div class="proe-w-stat"><span>VAT</span><strong>${sym} ${tax.toFixed(2)}</strong></div>
                <div class="proe-w-stat"><span>INVOICE TOTAL</span><strong style="color:var(--accent-terracotta)">${sym} ${tot.toFixed(2)}</strong></div>
            `;
        };
        [amt, curr, vat].forEach(el => el.addEventListener('input', calc));
        calc();
    });
})();

// Register Proe-Pay standalone support for data-plugin="pay"
(function registerPayStandalone() {
    const scripts = document.querySelectorAll('script[src*="proe-core.js"][data-plugin="pay"]');
    scripts.forEach((s) => {
        const host = s.nextElementSibling as HTMLElement | null;
        if (!host || !host.classList.contains('proe-widget-host')) return;
        const apiBase = new URL((s as HTMLScriptElement).src).origin;
        host.innerHTML = `
            <div class="proe-w-head">
                <div><div class="proe-w-kicker">// PROE-PAY UNIVERSAL</div><strong>EcoCash / InnBucks / ZIPIT Checkout</strong></div>
                <span class="proe-w-badge">SADC RAILS</span>
            </div>
            <form class="proe-w-grid ppay-s-form">
                <div class="proe-w-field"><label>Your Name</label><input type="text" class="ppay-s-name" placeholder="Full Name" required></div>
                <div class="proe-w-field"><label>Phone / Email</label><input type="text" class="ppay-s-contact" placeholder="+263 77..." required></div>
                <div class="proe-w-field"><label>Rail</label><select class="ppay-s-method"><option>EcoCash (USD / ZWG)</option><option>InnBucks (USD)</option><option>ZIPIT / ZimSwitch</option></select></div>
                <div class="proe-w-field"><label>Amount (USD)</label><input type="number" class="ppay-s-amt" value="25" step="any" required></div>
                <div class="proe-w-field" style="justify-content:flex-end;"><button type="submit" class="proe-w-btn">Pay & Get Ref</button></div>
            </form>
            <div class="proe-w-res ppay-s-out" style="grid-template-columns:1fr;"><span style="font-family:var(--font-mono);font-size:0.8rem;">Select EcoCash (*151#), InnBucks, or ZIPIT to generate your payment code.</span></div>
            <div class="proe-w-powered">Powered by <a href="${apiBase}" target="_blank">proe-nique inc</a></div>
        `;
        const form = host.querySelector('.ppay-s-form') as HTMLFormElement;
        const out = host.querySelector('.ppay-s-out') as HTMLElement;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const res = await fetch(`${apiBase}/api/plugins/pay/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    payer_name: (host.querySelector('.ppay-s-name') as HTMLInputElement).value,
                    contact: (host.querySelector('.ppay-s-contact') as HTMLInputElement).value,
                    method: (host.querySelector('.ppay-s-method') as HTMLSelectElement).value,
                    currency: "USD",
                    amount: parseFloat((host.querySelector('.ppay-s-amt') as HTMLInputElement).value) || 0
                })
            });
            const data = await res.json();
            out.innerHTML = res.ok
                ? `<strong style="color:#4ADE80;font-family:var(--font-mono);">✓ Ref ${data.payment_ref}: ${data.ussd_instruction}</strong>`
                : `<strong style="color:var(--accent-terracotta);font-family:var(--font-mono);">${data.error}</strong>`;
        });
    });
})();
