interface PulseMessage {
    id: string;
    sender: string;
    text: string;
    timestamp: string;
    status: "DELIVERED" | "QUEUED (OFFLINE)";
}

export async function mountProePulse(targetId: string): Promise<void> {
    const container = document.getElementById(targetId);
    if (!container) return;

    let simulateOffline = false;
    let messages: PulseMessage[] = [];
    let offlineQueue: PulseMessage[] = JSON.parse(localStorage.getItem('proe_pulse_queue') || '[]');

    container.innerHTML = `
        <div class="pcalc-wrapper">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// PROE-PULSE UNIVERSAL PLUGIN</span>
                    <h3>Low-Bandwidth & Offline-Queue Support Chat</h3>
                </div>
                <div style="display:flex; gap:0.5rem; align-items:center;">
                    <button type="button" id="ppulse-net-toggle" class="btn btn-secondary" style="padding: 0.35rem 0.7rem; font-size: 0.75rem;">
                        Network: ONLINE (Click to Test Offline)
                    </button>
                </div>
            </div>

            <div id="ppulse-feed" style="background: var(--bg-obsidian); border: 2px solid var(--border-hard); padding: 1rem; height: 220px; overflow-y: auto; margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.65rem;">
                <span class="mono-meta">Connecting to lightweight pulse stream...</span>
            </div>

            <form id="ppulse-form" style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1rem;">
                <input type="text" id="ppulse-sender" placeholder="Your Name" value="Client" style="width: 140px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.65rem; font-family: var(--font-mono);">
                <input type="text" id="ppulse-input" placeholder="Type message (survives 3G drops)..." style="flex: 1; min-width: 200px; background: var(--bg-obsidian); border: 2px solid var(--border-hard); color: var(--text-chalk); padding: 0.65rem; font-family: var(--font-mono);" required>
                <button type="submit" class="btn btn-primary">Send</button>
            </form>

            <div class="pcalc-embed-bar">
                <span class="mono-meta">UNIVERSAL EMBED SNIPPET:</span>
                <code>&lt;script src="http://127.0.0" data-plugin="pulse" data-theme="dark"&gt;&lt;/script&gt;</code>
            </div>
        </div>
    `;

    const feedEl = document.getElementById('ppulse-feed') as HTMLElement;
    const form = document.getElementById('ppulse-form') as HTMLFormElement;
    const senderInput = document.getElementById('ppulse-sender') as HTMLInputElement;
    const textInput = document.getElementById('ppulse-input') as HTMLInputElement;
    const toggleBtn = document.getElementById('ppulse-net-toggle') as HTMLButtonElement;

    function renderFeed(): void {
        const combined = [...messages, ...offlineQueue];
        feedEl.innerHTML = combined.map(m => {
            const isQueued = m.status !== "DELIVERED";
            return `
                <div style="border-left: 3px solid ${isQueued ? 'var(--accent-gold)' : 'var(--accent-terracotta)'}; padding-left: 0.75rem;">
                    <div style="display:flex; justify-content:space-between; font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted);">
                        <span>${m.sender}</span>
                        <span style="color: ${isQueued ? 'var(--accent-gold)' : '#4ADE80'};">${m.timestamp} • ${m.status}</span>
                    </div>
                    <div style="font-size: 0.92rem; margin-top: 2px;">${m.text}</div>
                </div>
            `;
        }).join('');
        feedEl.scrollTop = feedEl.scrollHeight;
    }

    async function flushQueueAndSync(): Promise<void> {
        if (simulateOffline || !navigator.onLine) {
            renderFeed();
            return;
        }

        // Flush any queued offline messages first
        while (offlineQueue.length > 0) {
            const nextMsg = offlineQueue[0];
            try {
                const res = await fetch('/api/plugins/pulse/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nextMsg)
                });
                if (res.ok) {
                    offlineQueue.shift();
                    localStorage.setItem('proe_pulse_queue', JSON.stringify(offlineQueue));
                } else {
                    break;
                }
            } catch {
                break;
            }
        }

        // Fetch latest messages
        try {
            const res = await fetch('/api/plugins/pulse/');
            if (res.ok) {
                const data = await res.json();
                messages = data.messages || [];
            }
        } catch {
            // Keep existing messages if offline
        }
        renderFeed();
    }

    toggleBtn.addEventListener('click', async () => {
        simulateOffline = !simulateOffline;
        if (simulateOffline) {
            toggleBtn.textContent = "Network: OFFLINE (Queuing Locally)";
            toggleBtn.style.borderColor = "var(--accent-terracotta)";
            toggleBtn.style.color = "var(--accent-terracotta)";
        } else {
            toggleBtn.textContent = "Network: ONLINE (Click to Test Offline)";
            toggleBtn.style.borderColor = "var(--accent-gold)";
            toggleBtn.style.color = "var(--accent-gold)";
            await flushQueueAndSync();
        }
    });

    form.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const text = textInput.value.trim();
        if (!text) return;

        const msg: PulseMessage = {
            id: `cli-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            sender: senderInput.value.trim() || "Client",
            text,
            timestamp: new Date().toTimeString().slice(0, 5),
            status: "QUEUED (OFFLINE)"
        };

        textInput.value = '';
        offlineQueue.push(msg);
        localStorage.setItem('proe_pulse_queue', JSON.stringify(offlineQueue));
        renderFeed();

        await flushQueueAndSync();
    });

    window.addEventListener('online', flushQueueAndSync);
    await flushQueueAndSync();
}
