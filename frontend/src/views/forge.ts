export function renderForgeView(container: HTMLElement): void {
    container.innerHTML = `
        <div class="section-header">
            <h2>Proe-Forge Client Repository Scaffolder</h2>
            <span class="mono-meta">DRF • TYPESCRIPT • RUST PYO3</span>
        </div>
        <p style="color: var(--text-muted); max-width: 760px; margin-bottom: 1.5rem;">
            Generate a genuine, pre-wired <strong>proe-nique inc</strong> starter codebase stamped with a cryptographic 
            <code>PNQ-SIG-</code> origin signature. Only projects forged here carry authentic signatures to load 
            and authenticate our universal SADC plugins.
        </p>

        <div class="plugin-slot" style="margin-top: 0; border-top-color: var(--accent-terracotta);">
            <div class="pcalc-header">
                <div>
                    <span class="mono-meta">// BLUEPRINT GENERATOR • 32-BIT & LOW-RAM TUNED</span>
                    <h3>Configure & Download Signed Client Base Code</h3>
                </div>
                <span class="status-tag">ZIP SCAFFOLDER</span>
            </div>

            <form id="forge-form">
                <div class="pcalc-grid" style="margin-bottom: 1.25rem;">
                    <div class="pcalc-field">
                        <label for="fg-name">Client Business / App Name</label>
                        <input type="text" id="fg-name" placeholder="e.g. Midlands Solar Ltd" required>
                    </div>

                    <div class="pcalc-field">
                        <label for="fg-slug">Project Folder Slug</label>
                        <input type="text" id="fg-slug" placeholder="e.g. midlands-solar" required>
                    </div>

                    <div class="pcalc-field">
                        <label for="fg-domain">Target Production Domain</label>
                        <input type="text" id="fg-domain" placeholder="e.g. midlandssolar.co.zw" required>
                    </div>

                    <div class="pcalc-field">
                        <label for="fg-theme">Default Client Theme</label>
                        <select id="fg-theme">
                            <option value="dark" selected>Savanna Dark (#0B0D10)</option>
                            <option value="light">Crisp Paper Light (#F8F8F5)</option>
                        </select>
                    </div>
                </div>

                <div class="pcalc-field" style="margin-bottom: 1.5rem;">
                    <label>Pre-Wired Universal SADC Plugins to Include</label>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.75rem; background: var(--bg-obsidian); border: 2px solid var(--border-hard); padding: 1rem;">
                        <label style="display:flex; align-items:center; gap:0.5rem; color:var(--text-chalk); cursor:pointer;">
                            <input type="checkbox" name="fg-plugin" value="calc" checked> Proe-Calc (SADC Currency & VAT)
                        </label>
                        <label style="display:flex; align-items:center; gap:0.5rem; color:var(--text-chalk); cursor:pointer;">
                            <input type="checkbox" name="fg-plugin" value="pay" checked> Proe-Pay (EcoCash / InnBucks / ZIPIT)
                        </label>
                        <label style="display:flex; align-items:center; gap:0.5rem; color:var(--text-chalk); cursor:pointer;">
                            <input type="checkbox" name="fg-plugin" value="fiscal"> Proe-Fiscal (Tax Invoice Builder)
                        </label>
                        <label style="display:flex; align-items:center; gap:0.5rem; color:var(--text-chalk); cursor:pointer;">
                            <input type="checkbox" name="fg-plugin" value="chronos"> Proe-Chronos (CAT/SAST Calendar)
                        </label>
                        <label style="display:flex; align-items:center; gap:0.5rem; color:var(--text-chalk); cursor:pointer;">
                            <input type="checkbox" name="fg-plugin" value="pulse"> Proe-Pulse (Offline Support Chat)
                        </label>
                    </div>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                    <span class="mono-meta">Includes: Django 5 + DRF + WhiteNoise + TS 5.8.3 + Rust Crate + deploy.sh</span>
                    <button type="submit" class="btn btn-primary" id="fg-submit-btn">Forge & Download Starter .ZIP</button>
                </div>
            </form>

            <div id="fg-status" class="mono-meta" style="margin-top: 1rem;"></div>
        </div>
    `;

    const form = document.getElementById('forge-form') as HTMLFormElement;
    const nameInput = document.getElementById('fg-name') as HTMLInputElement;
    const slugInput = document.getElementById('fg-slug') as HTMLInputElement;
    const domainInput = document.getElementById('fg-domain') as HTMLInputElement;
    const themeSelect = document.getElementById('fg-theme') as HTMLSelectElement;
    const submitBtn = document.getElementById('fg-submit-btn') as HTMLButtonElement;
    const statusBox = document.getElementById('fg-status') as HTMLElement;

    // Auto-generate clean slug when typing project name
    nameInput.addEventListener('input', () => {
        const autoSlug = nameInput.value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        slugInput.value = autoSlug;
    });

    form.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const checkedPlugins = Array.from(
            document.querySelectorAll('input[name="fg-plugin"]:checked')
        ).map(el => (el as HTMLInputElement).value);

        const payload = {
            project_name: nameInput.value.trim(),
            project_slug: slugInput.value.trim(),
            domain: domainInput.value.trim(),
            theme: themeSelect.value,
            plugins: checkedPlugins.length > 0 ? checkedPlugins : ['calc']
        };

        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in Rust & Packaging .ZIP...';
        statusBox.innerHTML = `<span class="mono-meta">Computing Rust origin signature & generating repository archive...</span>`;

        try {
            const res = await fetch('/api/forge/generate/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errData = await res.json();
                statusBox.innerHTML = `<span style="color: var(--accent-terracotta);">${errData.error || 'Failed to forge project.'}</span>`;
                return;
            }

            const sig = res.headers.get('X-Proe-Signature') || 'PNQ-SIG-VERIFIED';
            const blob = await res.blob();
            const downloadUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = `${payload.project_slug}-proe-nique-starter.zip`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(downloadUrl);

            statusBox.innerHTML = `
                <div style="background: var(--bg-obsidian); border: 2px solid #4ADE80; padding: 1rem; margin-top: 0.5rem;">
                    <div style="color: #4ADE80; font-weight: 700;">✓ FORGED & DOWNLOADED: ${payload.project_slug}-proe-nique-starter.zip</div>
                    <div style="margin-top: 4px; color: var(--text-chalk);">Origin Signature: <strong style="color: var(--accent-gold);">${sig}</strong></div>
                    <div style="margin-top: 4px; color: var(--text-muted); font-size: 0.78rem;">Extract on your dev machine, run <code>./deploy.sh</code>, and start coding inside <code>backend/</code> &amp; <code>frontend/src/</code>.</div>
                </div>
            `;
        } catch {
            statusBox.innerHTML = `<span style="color: var(--accent-terracotta);">Network error reaching Proe-Forge API.</span>`;
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Forge & Download Starter .ZIP';
        }
    });
}
