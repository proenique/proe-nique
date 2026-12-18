const METHOD_GUIDES: Record<string, { dial: string; account: string }> = {
    "EcoCash (USD / ZWG)": {
        dial: "Dial *151*1*1# or use EcoCash App",
        account: "Merchant / Biller Code: PROE-NIQUE (Gweru)"
    },
    "InnBucks (USD)": {
        dial: "Open InnBucks App -> Pay / Send",
        account: "Wallet Handle: @proenique-zw"
    },
    "OneMoney (ZWG / USD)": {
        dial: "Dial *111# -> Send Money / Merchant",
        account: "NetOne Merchant: PROE-NIQUE"
    },
    "ZIPIT / ZimSwitch": {
        dial: "Banking App -> ZIPIT Instant Transfer",
        account: "Bank: CABS / CBZ • Ref: Use Generated PAY-Code"
    },
    "SADC Regional EFT (ZAR / BWP)": {
        dial: "FNB / Nedbank / Standard Bank EFT",
        account: "SWIFT / EFT Clearing • Ref: Use Generated PAY-Code"
    }
};

export function mountProePay(targetId: string): void {
    const container = document.getElementById(targetId);
    if (!container) return;

    const methods = Object.keys(METHOD_GUIDES);

    container.innerHTML = `
        <div class="pcalc-wrapper">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// PROE-PAY UNIVERSAL PLUGIN</span>
                    <h3>SADC Mobile Money, USSD & Multi-Currency Checkout</h3>
                </div>
                <span class="status-tag">ECOCASH • INNBUCKS • ZIPIT</span>
            </div>

            <form id="ppay-form">
                <div class="pcalc-grid">
                    <div class="pcalc-field">
                        <label for="ppay-name">Customer / Payer Name</label>
                        <input type="text" id="ppay-name" placeholder="e.g. Tendai M." required>
                    </div>

                    <div class="pcalc-field">
                        <label for="ppay-contact">Mobile Number or Email</label>
                        <input type="text" id="ppay-contact" placeholder="e.g. +263 77..." required>
                    </div>

                    <div class="pcalc-field">
                        <label for="ppay-method">Payment Rail</label>
                        <select id="ppay-method">
                            ${methods.map(m => `<option value="${m}">${m}</option>`).join('')}
                        </select>
                    </div>

                    <div class="pcalc-field">
                        <label for="ppay-currency">Currency</label>
                        <select id="ppay-currency">
                            <option value="USD" selected>USD ($)</option>
                            <option value="ZWG">ZWG (ZiG)</option>
                            <option value="ZAR">ZAR (R)</option>
                            <option value="BWP">BWP (P)</option>
                        </select>
                    </div>

                    <div class="pcalc-field">
                        <label for="ppay-amount">Amount to Pay</label>
                        <input type="number" id="ppay-amount" value="50.00" min="0.5" step="any" required>
                    </div>

                    <div class="pcalc-field">
                        <label for="ppay-ref">Quote / Invoice Reference</label>
                        <input type="text" id="ppay-ref" placeholder="e.g. PNQ-... or Order #102">
                    </div>
                </div>

                <div id="ppay-guide-box" class="pcalc-results" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));"></div>

                <div style="display: flex; justify-content: flex-end; margin-bottom: 1rem;">
                    <button type="submit" class="btn btn-primary" id="ppay-submit-btn">Generate Payment Reference & Log</button>
                </div>
            </form>

            <div id="ppay-receipt-box" style="margin-bottom: 1rem;"></div>

            <div class="pcalc-embed-bar">
                <span class="mono-meta">UNIVERSAL EMBED SNIPPET:</span>
                <code>&lt;script src="http://127.0.0" data-plugin="pay" data-theme="dark"&gt;&lt;/script&gt;</code>
            </div>
        </div>
    `;

    const form = document.getElementById('ppay-form') as HTMLFormElement;
    const methodEl = document.getElementById('ppay-method') as HTMLSelectElement;
    const currEl = document.getElementById('ppay-currency') as HTMLSelectElement;
    const amtEl = document.getElementById('ppay-amount') as HTMLInputElement;
    const guideBox = document.getElementById('ppay-guide-box') as HTMLElement;
    const receiptBox = document.getElementById('ppay-receipt-box') as HTMLElement;
    const submitBtn = document.getElementById('ppay-submit-btn') as HTMLButtonElement;

    function updateGuide(): void {
        const info = METHOD_GUIDES[methodEl.value] || METHOD_GUIDES["EcoCash (USD / ZWG)"];
        const amt = parseFloat(amtEl.value) || 0;
        guideBox.innerHTML = `
            <div class="pcalc-stat">
                <span>USSD / TRANSFER ACTION</span>
                <strong style="font-size: 1rem; color: var(--accent-gold);">${info.dial}</strong>
            </div>
            <div class="pcalc-stat">
                <span>MERCHANT DESTINATION</span>
                <strong style="font-size: 0.95rem;">${info.account}</strong>
            </div>
            <div class="pcalc-stat pcalc-total">
                <span>DUE NOW (${currEl.value})</span>
                <strong>${currEl.value} ${amt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </div>
        `;
    }

    [methodEl, currEl, amtEl].forEach(el => {
        el.addEventListener('input', updateGuide);
        el.addEventListener('change', updateGuide);
    });
    updateGuide();

    form.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Generating Ref...';

        const payload = {
            payer_name: (document.getElementById('ppay-name') as HTMLInputElement).value,
            contact: (document.getElementById('ppay-contact') as HTMLInputElement).value,
            method: methodEl.value,
            currency: currEl.value,
            amount: parseFloat(amtEl.value) || 0,
            merchant_ref: (document.getElementById('ppay-ref') as HTMLInputElement).value || 'Direct Checkout'
        };

        try {
            const res = await fetch('/api/plugins/pay/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                receiptBox.innerHTML = `
                    <div style="background: var(--bg-obsidian); border: 2px solid #4ADE80; padding: 1rem; font-family: var(--font-mono); font-size: 0.85rem;">
                        <div style="color: #4ADE80; font-weight: 700;">✓ PAYMENT INTENT LOGGED: ${data.payment_ref}</div>
                        <div style="margin-top: 4px;">Instruction: ${data.ussd_instruction}</div>
                        <div style="color: var(--text-muted); margin-top: 4px;">Quote <strong>${data.payment_ref}</strong> as your transfer reference for instant reconciliation.</div>
                    </div>
                `;
            } else {
                receiptBox.innerHTML = `<span style="color: var(--accent-terracotta); font-family: var(--font-mono);">${data.error}</span>`;
            }
        } catch {
            receiptBox.innerHTML = `<span style="color: var(--accent-terracotta); font-family: var(--font-mono);">Network error logging payment intent.</span>`;
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Generate Payment Reference & Log';
        }
    });
}
