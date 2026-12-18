interface ChronosMeta {
    timezone: string;
    server_time_cat: string;
    holidays: Record<string, string>;
    slots: string[];
}

export async function mountProeChronos(targetId: string): Promise<void> {
    const container = document.getElementById(targetId);
    if (!container) return;

    let meta: ChronosMeta = {
        timezone: "CAT / SAST (UTC+2)",
        server_time_cat: new Date().toISOString().slice(0, 16).replace('T', ' ') + " CAT",
        holidays: {
            "04-18": "Zimbabwe Independence Day (ZW)",
            "05-01": "Workers' Day (SADC)",
            "05-25": "Africa Day (SADC)",
            "12-22": "National Unity Day (ZW)",
            "12-25": "Christmas Day (SADC)",
            "12-26": "Boxing / Goodwill Day (SADC)"
        },
        slots: ["09:00 CAT", "11:00 CAT", "14:00 CAT", "16:00 CAT"]
    };

    try {
        const res = await fetch('/api/plugins/chronos/');
        if (res.ok) {
            meta = await res.json();
        }
    } catch {
        // Fallback offline metadata already set
    }

    // Default to tomorrow's date
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    container.innerHTML = `
        <div class="pcalc-wrapper">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// PROE-CHRONOS UNIVERSAL PLUGIN</span>
                    <h3>SADC Regional Booking & Holiday-Aware Scheduler</h3>
                </div>
                <span class="status-tag">${meta.timezone}</span>
            </div>

            <form id="pchronos-form" class="pcalc-grid">
                <div class="pcalc-field">
                    <label for="pchronos-name">Your Name / Company</label>
                    <input type="text" id="pchronos-name" placeholder="e.g. Tatenda M. / ZimTech" required>
                </div>

                <div class="pcalc-field">
                    <label for="pchronos-date">Preferred Date</label>
                    <input type="date" id="pchronos-date" value="${tomorrow}" required>
                </div>

                <div class="pcalc-field">
                    <label for="pchronos-slot">Time Slot (${meta.timezone})</label>
                    <select id="pchronos-slot">
                        ${meta.slots.map(s => `<option value="${s}">${s}</option>`).join('')}
                    </select>
                </div>

                <div class="pcalc-field">
                    <label for="pchronos-topic">Consultation Focus</label>
                    <select id="pchronos-topic">
                        <option value="Custom Web App">Custom Web App Architecture</option>
                        <option value="IT Consulting">IT Infrastructure & Linux Audit</option>
                        <option value="SEO & Speed">Technical SEO & Speed Optimization</option>
                        <option value="Plugin Licensing">Universal Plugin Integration</option>
                    </select>
                </div>

                <div class="pcalc-field" style="justify-content: flex-end;">
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Confirm SADC Slot</button>
                </div>
            </form>

            <div id="pchronos-status" class="pcalc-results" style="grid-template-columns: 1fr;">
                <span class="mono-meta">Server Sync: ${meta.server_time_cat} • Automatically blocks SADC public holidays.</span>
            </div>

            <div class="pcalc-embed-bar">
                <span class="mono-meta">UNIVERSAL EMBED SNIPPET:</span>
                <code>&lt;script src="http://127.0.0" data-plugin="chronos" data-theme="dark"&gt;&lt;/script&gt;</code>
            </div>
        </div>
    `;

    const form = document.getElementById('pchronos-form') as HTMLFormElement;
    const dateInput = document.getElementById('pchronos-date') as HTMLInputElement;
    const statusBox = document.getElementById('pchronos-status') as HTMLElement;

    dateInput.addEventListener('change', () => {
        const mmDd = dateInput.value.slice(5, 10);
        if (meta.holidays[mmDd]) {
            statusBox.innerHTML = `<span style="color: var(--accent-gold); font-family: var(--font-mono);">⚠ SADC HOLIDAY NOTICE: ${dateInput.value} is ${meta.holidays[mmDd]}. Please pick another date.</span>`;
        } else {
            statusBox.innerHTML = `<span class="mono-meta">✓ ${dateInput.value} is an open SADC business day.</span>`;
        }
    });

    form.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const payload = {
            client_name: (document.getElementById('pchronos-name') as HTMLInputElement).value,
            date: dateInput.value,
            slot: (document.getElementById('pchronos-slot') as HTMLSelectElement).value,
            topic: (document.getElementById('pchronos-topic') as HTMLSelectElement).value,
        };

        try {
            const res = await fetch('/api/plugins/chronos/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) {
                statusBox.innerHTML = `<span style="color: var(--accent-terracotta); font-family: var(--font-mono);">${data.error}</span>`;
                return;
            }
            statusBox.innerHTML = `
                <div class="pcalc-stat">
                    <span>BOOKING CONFIRMED • REF: ${data.booking_code}</span>
                    <strong style="color: #4ADE80;">${data.date} at ${data.slot_cat} (${data.topic})</strong>
                </div>
            `;
        } catch {
            statusBox.innerHTML = `<span style="color: var(--accent-terracotta); font-family: var(--font-mono);">Offline: Could not reach booking server.</span>`;
        }
    });
}
