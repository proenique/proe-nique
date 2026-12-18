interface FiscalLineItem {
    desc: string;
    qty: number;
    unitPrice: number;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
    USD: "$",
    ZWG: "ZiG",
    ZAR: "R",
    BWP: "P",
    ZMW: "ZK",
    MWK: "MK",
    NAD: "N$",
    MZN: "MT"
};

function generateFiscalHash(seed: string): string {
    let h = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
        h ^= seed.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return `FSC-${(h >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

function openFiscalPrintWindow(
    seller: string,
    client: string,
    currency: string,
    vatRate: number,
    items: FiscalLineItem[],
    subtotal: number,
    vatAmount: number,
    grandTotal: number,
    fiscalCode: string
): void {
    const sym = CURRENCY_SYMBOLS[currency] || "$";
    const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const nowStr = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

    const win = window.open('', '_blank', 'width=800,height=880');
    if (!win) {
        alert('Please allow pop-ups to print or save your invoice.');
        return;
    }

    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Invoice ${fiscalCode} — ${seller}</title>
<style>
  body { font-family: system-ui, sans-serif; color: #111827; margin: 0; padding: 28px; background: #fff; }
  .inv-box { max-width: 720px; margin: 0 auto; border: 2px solid #111827; padding: 26px; }
  .inv-head { display: flex; justify-content: space-between; border-bottom: 2px solid #111827; padding-bottom: 14px; margin-bottom: 18px; }
  .inv-title { font-family: monospace; font-size: 20px; font-weight: 800; }
  .inv-meta { text-align: right; font-family: monospace; font-size: 12px; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
  th, td { border: 1px solid #D1D5DB; padding: 9px 11px; text-align: left; }
  th { background: #F3F4F6; font-family: monospace; font-size: 12px; text-transform: uppercase; }
  .num { text-align: right; font-family: monospace; }
  .totals { width: 300px; margin-left: auto; font-family: monospace; font-size: 13px; }
  .totals div { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #E5E7EB; }
  .totals .grand { background: #111827; color: #fff; padding: 9px 10px; font-weight: 700; font-size: 15px; margin-top: 6px; }
  .stamp { margin-top: 22px; padding-top: 12px; border-top: 1px dashed #9CA3AF; font-family: monospace; font-size: 11px; color: #4B5563; display: flex; justify-content: space-between; }
  @media print { .no-print { display: none; } body { padding: 0; } .inv-box { border: none; } }
</style>
</head>
<body>
  <div class="no-print" style="max-width:720px; margin:0 auto 12px; text-align:right;">
    <button onclick="window.print()" style="background:#E05A36; color:#fff; border:none; padding:9px 16px; font-family:monospace; font-weight:700; cursor:pointer;">Print / Save PDF Invoice</button>
  </div>
  <div class="inv-box">
    <div class="inv-head">
      <div>
        <div class="inv-title">${seller}</div>
        <div style="font-size:12px; color:#4B5563; margin-top:4px;">Billed To: <strong>${client}</strong></div>
      </div>
      <div class="inv-meta">
        <div><strong>TAX INVOICE / RECEIPT</strong></div>
        <div>DOC REF: <strong>${fiscalCode}</strong></div>
        <div>ISSUED: ${nowStr}</div>
        <div>CURRENCY: ${currency}</div>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="num">Qty</th>
          <th class="num">Unit Price</th>
          <th class="num">Line Total</th>
        </tr>
      </thead>
      <tbody>
        ${items.map(it => `
          <tr>
            <td>${it.desc}</td>
            <td class="num">${it.qty}</td>
            <td class="num">${sym} ${fmt(it.unitPrice)}</td>
            <td class="num">${sym} ${fmt(it.qty * it.unitPrice)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div class="totals">
      <div><span>SUBTOTAL:</span><span>${sym} ${fmt(subtotal)}</span></div>
      <div><span>VAT (${(vatRate * 100).toFixed(1)}%):</span><span>${sym} ${fmt(vatAmount)}</span></div>
      <div class="grand"><span>TOTAL DUE:</span><span>${sym} ${fmt(grandTotal)}</span></div>
    </div>
    <div class="stamp">
      <span>VERIFICATION HASH: ${fiscalCode}</span>
      <span>Generated via Proe-Fiscal (proe-nique inc)</span>
    </div>
  </div>
</body>
</html>`);
    win.document.close();
}

export function mountProeFiscal(targetId: string): void {
    const container = document.getElementById(targetId);
    if (!container) return;

    const items: FiscalLineItem[] = [
        { desc: "Custom Web Portal Development", qty: 1, unitPrice: 450.00 },
        { desc: "Proe-Core Universal Plugin Integration", qty: 2, unitPrice: 50.00 }
    ];

    container.innerHTML = `
        <div class="pcalc-wrapper">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// PROE-FISCAL UNIVERSAL PLUGIN</span>
                    <h3>SADC Multi-Currency Invoice & Tax Receipt Builder</h3>
                </div>
                <span class="status-tag">ZERO-SERVER PDF PRINT</span>
            </div>

            <div class="pcalc-grid" style="margin-bottom: 1rem;">
                <div class="pcalc-field">
                    <label for="pf-seller">Your Business Name</label>
                    <input type="text" id="pf-seller" value="proe-nique inc (Gweru)" required>
                </div>
                <div class="pcalc-field">
                    <label for="pf-client">Client / Customer Name</label>
                    <input type="text" id="pf-client" value="Midlands Enterprise Ltd" required>
                </div>
                <div class="pcalc-field">
                    <label for="pf-currency">Invoice Currency</label>
                    <select id="pf-currency">
                        <option value="USD" selected>USD ($)</option>
                        <option value="ZWG">ZWG (ZiG)</option>
                        <option value="ZAR">ZAR (R)</option>
                        <option value="BWP">BWP (P)</option>
                        <option value="ZMW">ZMW (ZK)</option>
                        <option value="MWK">MWK (MK)</option>
                        <option value="NAD">NAD (N$)</option>
                        <option value="MZN">MZN (MT)</option>
                    </select>
                </div>
                <div class="pcalc-field">
                    <label for="pf-vat">VAT Rate</label>
                    <select id="pf-vat">
                        <option value="0.15" selected>Zimbabwe VAT (15%)</option>
                        <option value="0.155">Zimbabwe ZIMRA 2026 (15.5%)</option>
                        <option value="0.16">Zambia / Mozambique (16%)</option>
                        <option value="0.14">Botswana (14%)</option>
                        <option value="0.00">Zero-Rated / Exempt (0%)</option>
                    </select>
                </div>
            </div>

            <div style="display: flex; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 1rem;">
                <input type="text" id="pf-item-desc" placeholder="Line item description..." style="flex: 2; min-width: 180px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.6rem; font-family: var(--font-mono);">
                <input type="number" id="pf-item-qty" value="1" min="1" style="width: 75px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.6rem; font-family: var(--font-mono);">
                <input type="number" id="pf-item-price" placeholder="Unit Price" step="any" style="width: 120px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.6rem; font-family: var(--font-mono);">
                <button type="button" id="pf-add-btn" class="btn btn-secondary" style="padding: 0.6rem 1rem;">+ Add Item</button>
            </div>

            <div id="pf-items-list" style="background: var(--bg-obsidian); border: 2px solid var(--border-hard); padding: 0.85rem; margin-bottom: 1rem; font-family: var(--font-mono); font-size: 0.85rem;"></div>

            <div id="pf-totals-bar" class="pcalc-results"></div>

            <div style="display: flex; justify-content: flex-end; margin-bottom: 1rem;">
                <button type="button" id="pf-print-btn" class="btn btn-primary">Generate & Print Tax Invoice</button>
            </div>

            <div class="pcalc-embed-bar">
                <span class="mono-meta">UNIVERSAL EMBED SNIPPET:</span>
                <code>&lt;script src="http://127.0.0" data-plugin="fiscal" data-theme="dark"&gt;&lt;/script&gt;</code>
            </div>
        </div>
    `;

    const sellerEl = document.getElementById('pf-seller') as HTMLInputElement;
    const clientEl = document.getElementById('pf-client') as HTMLInputElement;
    const currEl = document.getElementById('pf-currency') as HTMLSelectElement;
    const vatEl = document.getElementById('pf-vat') as HTMLSelectElement;
    const descEl = document.getElementById('pf-item-desc') as HTMLInputElement;
    const qtyEl = document.getElementById('pf-item-qty') as HTMLInputElement;
    const priceEl = document.getElementById('pf-item-price') as HTMLInputElement;
    const addBtn = document.getElementById('pf-add-btn') as HTMLButtonElement;
    const printBtn = document.getElementById('pf-print-btn') as HTMLButtonElement;
    const listEl = document.getElementById('pf-items-list') as HTMLElement;
    const totalsEl = document.getElementById('pf-totals-bar') as HTMLElement;

    let currentCode = "";
    let subtotal = 0;
    let vatAmount = 0;
    let grandTotal = 0;

    function renderInvoice(): void {
        const curr = currEl.value;
        const sym = CURRENCY_SYMBOLS[curr] || "$";
        const vatRate = parseFloat(vatEl.value) || 0;
        const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        subtotal = items.reduce((acc, it) => acc + it.qty * it.unitPrice, 0);
        vatAmount = subtotal * vatRate;
        grandTotal = subtotal + vatAmount;
        currentCode = generateFiscalHash(`${sellerEl.value}:${clientEl.value}:${curr}:${grandTotal.toFixed(2)}:${items.length}`);

        listEl.innerHTML = items.length === 0
            ? `<span style="color: var(--text-muted);">No line items added yet.</span>`
            : items.map((it, idx) => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding: 6px 0; border-bottom: 1px dashed var(--border-hard);">
                    <span>${it.qty}x ${it.desc} (@ ${sym}${fmt(it.unitPrice)})</span>
                    <span>
                        <strong>${sym} ${fmt(it.qty * it.unitPrice)}</strong>
                        <button type="button" data-del-idx="${idx}" style="margin-left:10px; background:none; border:1px solid var(--accent-terracotta); color:var(--accent-terracotta); cursor:pointer; padding:1px 6px;">×</button>
                    </span>
                </div>
            `).join('');

        listEl.querySelectorAll('[data-del-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt((btn as HTMLElement).getAttribute('data-del-idx') || '-1');
                if (idx >= 0) {
                    items.splice(idx, 1);
                    renderInvoice();
                }
            });
        });

        totalsEl.innerHTML = `
            <div class="pcalc-stat"><span>FISCAL HASH</span><strong style="color: var(--accent-gold); font-size: 1.1rem;">${currentCode}</strong></div>
            <div class="pcalc-stat"><span>SUBTOTAL + VAT</span><strong style="font-size: 1.1rem;">${sym} ${fmt(subtotal)} + ${sym} ${fmt(vatAmount)}</strong></div>
            <div class="pcalc-stat pcalc-total"><span>INVOICE TOTAL (${curr})</span><strong>${sym} ${fmt(grandTotal)}</strong></div>
        `;
    }

    addBtn.addEventListener('click', () => {
        const desc = descEl.value.trim();
        const qty = parseInt(qtyEl.value) || 1;
        const unitPrice = parseFloat(priceEl.value) || 0;
        if (!desc || unitPrice <= 0) return;

        items.push({ desc, qty, unitPrice });
        descEl.value = '';
        qtyEl.value = '1';
        priceEl.value = '';
        renderInvoice();
    });

    [sellerEl, clientEl, currEl, vatEl].forEach(el => {
        el.addEventListener('input', renderInvoice);
        el.addEventListener('change', renderInvoice);
    });

    printBtn.addEventListener('click', () => {
        openFiscalPrintWindow(
            sellerEl.value.trim() || "proe-nique inc",
            clientEl.value.trim() || "Valued Client",
            currEl.value,
            parseFloat(vatEl.value) || 0,
            items,
            subtotal,
            vatAmount,
            grandTotal,
            currentCode
        );
    });

    renderInvoice();
}
