interface CurrencyInfo {
    name: string;
    symbol: string;
    rate: number;
}

interface TaxPreset {
    id: string;
    label: string;
    rate: number;
}

interface CalcConfig {
    currencies: Record<string, CurrencyInfo>;
    tax_presets: TaxPreset[];
}

const FALLBACK_CONFIG: CalcConfig = {
    currencies: {
        USD: { name: "US Dollar", symbol: "$", rate: 1.0 },
        ZWG: { name: "Zimbabwe Gold", symbol: "ZiG", rate: 26.58 },
        ZAR: { name: "South African Rand", symbol: "R", rate: 17.60 },
        BWP: { name: "Botswana Pula", symbol: "P", rate: 13.55 },
        ZMW: { name: "Zambian Kwacha", symbol: "ZK", rate: 21.68 },
        MWK: { name: "Malawian Kwacha", symbol: "MK", rate: 1734.0 },
        NAD: { name: "Namibian Dollar", symbol: "N$", rate: 17.60 },
        MZN: { name: "Mozambican Metical", symbol: "MT", rate: 63.90 }
    },
    tax_presets: [
        { id: "zw-15", label: "Zimbabwe Standard VAT (15%)", rate: 0.15 },
        { id: "zw-155", label: "Zimbabwe ZIMRA 2026 VAT (15.5%)", rate: 0.155 },
        { id: "za-15", label: "South Africa / Namibia VAT (15%)", rate: 0.15 },
        { id: "zm-16", label: "Zambia / Mozambique VAT (16%)", rate: 0.16 },
        { id: "bw-14", label: "Botswana VAT (14%)", rate: 0.14 },
        { id: "none", label: "Tax Exempt / Export (0%)", rate: 0.0 }
    ]
};

export async function mountProeCalc(targetId: string): Promise<void> {
    const container = document.getElementById(targetId);
    if (!container) return;

    let config: CalcConfig = FALLBACK_CONFIG;
    let statusBadge = "OFFLINE CACHE";

    try {
        const res = await fetch('/api/plugins/calc/rates/');
        if (res.ok) {
            config = await res.json();
            localStorage.setItem('proe_calc_cache', JSON.stringify(config));
            statusBadge = "LIVE SYNC";
        }
    } catch {
        const cached = localStorage.getItem('proe_calc_cache');
        if (cached) config = JSON.parse(cached);
    }

    const currencyKeys = Object.keys(config.currencies);

    container.innerHTML = `
        <div class="pcalc-wrapper">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// PROE-CALC UNIVERSAL PLUGIN</span>
                    <h3>SADC Multi-Currency & VAT Engine</h3>
                </div>
                <span class="status-tag">${statusBadge}</span>
            </div>

            <div class="pcalc-grid">
                <div class="pcalc-field">
                    <label for="pcalc-amount">Amount</label>
                    <input type="number" id="pcalc-amount" value="100" min="0" step="any">
                </div>

                <div class="pcalc-field">
                    <label for="pcalc-from">From Currency</label>
                    <select id="pcalc-from">
                        ${currencyKeys.map(code => `<option value="${code}" ${code === 'USD' ? 'selected' : ''}>${code} — ${config.currencies[code].name}</option>`).join('')}
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="pcalc-to">To Currency</label>
                    <select id="pcalc-to">
                        ${currencyKeys.map(code => `<option value="${code}" ${code === 'ZWG' ? 'selected' : ''}>${code} — ${config.currencies[code].name}</option>`).join('')}
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="pcalc-tax">Tax / VAT Rule</label>
                    <select id="pcalc-tax">
                        ${config.tax_presets.map(t => `<option value="${t.rate}">${t.label}</option>`).join('')}
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="pcalc-mode">VAT Calculation Mode</label>
                    <select id="pcalc-mode">
                        <option value="add">Add VAT (Exclusive → Inclusive)</option>
                        <option value="remove">Extract VAT (Inclusive → Base)</option>
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="pcalc-custom-rate">Custom Rate Override (1 USD = ?)</label>
                    <input type="number" id="pcalc-custom-rate" placeholder="Auto (Interbank)" step="any">
                </div>
            </div>

            <div class="pcalc-results" id="pcalc-output"></div>

            <div class="pcalc-embed-bar">
                <span class="mono-meta">UNIVERSAL EMBED SNIPPET:</span>
                <code>&lt;script src="http://127.0.0" data-plugin="calc" data-theme="dark"&gt;&lt;/script&gt;</code>
            </div>
        </div>
    `;

    const amountEl = document.getElementById('pcalc-amount') as HTMLInputElement;
    const fromEl = document.getElementById('pcalc-from') as HTMLSelectElement;
    const toEl = document.getElementById('pcalc-to') as HTMLSelectElement;
    const taxEl = document.getElementById('pcalc-tax') as HTMLSelectElement;
    const modeEl = document.getElementById('pcalc-mode') as HTMLSelectElement;
    const customRateEl = document.getElementById('pcalc-custom-rate') as HTMLInputElement;
    const outputEl = document.getElementById('pcalc-output') as HTMLElement;

    function recalculate(): void {
        const rawAmount = parseFloat(amountEl.value) || 0;
        const fromCode = fromEl.value;
        const toCode = toEl.value;
        const vatRate = parseFloat(taxEl.value) || 0;
        const mode = modeEl.value;

        const fromInfo = config.currencies[fromCode];
        const toInfo = config.currencies[toCode];

        // Allow manual rate override when converting from USD or directly between pairs
        const customRate = parseFloat(customRateEl.value);
        let convertedBase: number;

        if (!isNaN(customRate) && customRate > 0 && fromCode === 'USD') {
            convertedBase = rawAmount * customRate;
        } else {
            const usdValue = rawAmount / fromInfo.rate;
            convertedBase = usdValue * toInfo.rate;
        }

        let netAmount = convertedBase;
        let vatAmount = 0;
        let grossAmount = convertedBase;

        if (mode === 'add') {
            vatAmount = netAmount * vatRate;
            grossAmount = netAmount + vatAmount;
        } else {
            netAmount = grossAmount / (1 + vatRate);
            vatAmount = grossAmount - netAmount;
        }

        const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        outputEl.innerHTML = `
            <div class="pcalc-stat">
                <span>NET BASE (${toCode})</span>
                <strong>${toInfo.symbol} ${fmt(netAmount)}</strong>
            </div>
            <div class="pcalc-stat">
                <span>VAT (${(vatRate * 100).toFixed(1)}%)</span>
                <strong style="color: var(--accent-gold);">${toInfo.symbol} ${fmt(vatAmount)}</strong>
            </div>
            <div class="pcalc-stat pcalc-total">
                <span>TOTAL PAYABLE (${toCode})</span>
                <strong>${toInfo.symbol} ${fmt(grossAmount)}</strong>
            </div>
        `;
    }

    [amountEl, fromEl, toEl, taxEl, modeEl, customRateEl].forEach(el => {
        el.addEventListener('input', recalculate);
        el.addEventListener('change', recalculate);
    });

    recalculate();
}

// Auto-mount if loaded as a standalone drop-in script on any external site
if (document.getElementById('proe-calc-mount') && !window.location.pathname.startsWith('/plugins')) {
    mountProeCalc('proe-calc-mount');
}
