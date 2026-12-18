use pyo3::prelude::*;
use pyo3::types::PyDict;
use pyo3::types::PyList;

/// Deterministic FNV-1a 64-bit hash to generate tamper-evident quote reference codes
/// without pulling in heavy external crypto crates.
fn generate_quote_hash(payload: &str) -> String {
    let mut hash: u64 = 0xcbf29ce484222325;
    for byte in payload.as_bytes() {
        hash ^= *byte as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    format!("PNQ-{:012X}", hash & 0xFFFFFFFFFFFF)
}

fn get_currency_meta(code: &str) -> (&'static str, f64) {
    match code {
        "ZWG" => ("ZiG", 26.58),
        "ZAR" => ("R", 17.60),
        "BWP" => ("P", 13.55),
        "ZMW" => ("ZK", 21.68),
        "MWK" => ("MK", 1734.00),
        "NAD" => ("N$", 17.60),
        "MZN" => ("MT", 63.90),
        _ => ("$", 1.00),
    }
}

/// Helper to extract inner text between an opening tag prefix and closing tag (case-insensitive)
fn extract_tag_content(html_lower: &str, html_orig: &str, open_prefix: &str, close_tag: &str) -> Option<String> {
    let start_pos = html_lower.find(open_prefix)?;
    let tag_end = html_lower[start_pos..].find('>')? + start_pos + 1;
    let end_pos = html_lower[tag_end..].find(close_tag)? + tag_end;
    let text = html_orig[tag_end..end_pos].trim();
    if text.is_empty() {
        None
    } else {
        Some(text.split_whitespace().collect::<Vec<_>>().join(" "))
    }
}

/// Checks if a meta tag with a given name has a non-empty content attribute
fn has_meta_tag(html_lower: &str, meta_name: &str) -> bool {
    let mut search_idx = 0;
    while let Some(pos) = html_lower[search_idx..].find("<meta") {
        let abs_start = search_idx + pos;
        if let Some(end_offset) = html_lower[abs_start..].find('>') {
            let tag_slice = &html_lower[abs_start..=abs_start + end_offset];
            if tag_slice.contains(meta_name) && tag_slice.contains("content=") {
                return true;
            }
            search_idx = abs_start + end_offset + 1;
        } else {
            break;
        }
    }
    false
}

#[pyfunction]
fn analyze_html_seo(py: Python<'_>, url: &str, html_body: &str) -> PyResult<PyObject> {
    let html_lower = html_body.to_lowercase();
    let payload_bytes = html_body.len();
    let payload_kb = (payload_bytes as f64) / 1024.0;

    // Estimate download + parse time on typical SADC 3G mobile connection (~350 Kbps = 43.75 KB/s)
    let est_3g_seconds = (payload_kb / 43.75) + 0.35; // +350ms DNS/TLS latency overhead

    // 1. Core SEO Elements
    let title = extract_tag_content(&html_lower, html_body, "<title", "</title>");
    let has_title = title.is_some();
    let title_len = title.as_ref().map(|t| t.chars().count()).unwrap_or(0);

    let has_meta_desc = has_meta_tag(&html_lower, "name=\"description\"")
        || has_meta_tag(&html_lower, "name='description'");
    let has_viewport = has_meta_tag(&html_lower, "name=\"viewport\"")
        || has_meta_tag(&html_lower, "name='viewport'");

    let h1_count = html_lower.matches("<h1").count();
    let script_count = html_lower.matches("<script").count();

    // 2. Image Alt Accessibility & Bandwidth Audit
    let mut img_total = 0usize;
    let mut img_missing_alt = 0usize;
    let mut idx = 0usize;
    while let Some(pos) = html_lower[idx..].find("<img") {
        let abs_start = idx + pos;
        if let Some(end_offset) = html_lower[abs_start..].find('>') {
            let img_tag = &html_lower[abs_start..=abs_start + end_offset];
            img_total += 1;
            if !img_tag.contains("alt=") || img_tag.contains("alt=\"\"") || img_tag.contains("alt=''") {
                img_missing_alt += 1;
            }
            idx = abs_start + end_offset + 1;
        } else {
            break;
        }
    }

    // 3. Scoring Engine (100 points max) & Actionable Recommendations
    let mut score: i32 = 100;
    let recommendations = PyList::empty_bound(py);

    if !has_title {
        score -= 20;
        recommendations.append("CRITICAL: Missing <title> tag. Search engines cannot index page subject.")?;
    } else if !(15..=65).contains(&title_len) {
        score -= 5;
        recommendations.append("OPTIMIZE: Keep <title> between 15 and 65 characters for SADC mobile SERPs.")?;
    }

    if !has_meta_desc {
        score -= 15;
        recommendations.append("HIGH: Missing meta description. Add a 120-155 char summary to boost click-through rate.")?;
    }

    if !has_viewport {
        score -= 15;
        recommendations.append("MOBILE: Missing viewport meta tag. Page will render poorly on Android/iOS phones.")?;
    }

    if h1_count == 0 {
        score -= 12;
        recommendations.append("STRUCTURE: No <h1> heading found. Add a primary keyword heading.")?;
    } else if h1_count > 1 {
        score -= 5;
        recommendations.append("STRUCTURE: Multiple <h1> tags detected. Use a single primary <h1> per page.")?;
    }

    if payload_kb > 250.0 {
        score -= 20;
        recommendations.append("BANDWIDTH HEAVY: HTML payload exceeds 250KB. High data cost for Southern African mobile users.")?;
    } else if payload_kb > 100.0 {
        score -= 8;
        recommendations.append("BANDWIDTH: HTML exceeds 100KB. Enable WhiteNoise/Brotli compression and strip unused DOM.")?;
    }

    if script_count > 12 {
        score -= 10;
        recommendations.append("JS BLOAT: Over 12 <script> tags detected. Replace heavy frameworks with lean TypeScript.")?;
    }

    if img_missing_alt > 0 {
        let penalty = (img_missing_alt.min(5) * 2) as i32;
        score -= penalty;
        recommendations.append(format!(
            "ACCESSIBILITY/SEO: {} of {} images lack descriptive alt attributes (hurts low-data image-off browsing).",
            img_missing_alt, img_total
        ))?;
    }

    if recommendations.is_empty() {
        recommendations.append("EXCELLENT: Page meets proe-nique lean bandwidth and technical SEO standards.")?;
    }

    let final_score = score.clamp(0, 100);
    let grade = match final_score {
        90..=100 => "A (SADC Ultra-Lean)",
        75..=89 => "B (Good)",
        55..=74 => "C (Needs Optimization)",
        _ => "D (Heavy / Poor SEO)",
    };

    let result = PyDict::new_bound(py);
    result.set_item("url", url)?;
    result.set_item("engine", "proe_nique_engine::seo_scanner (Rust)")?;
    result.set_item("score", final_score)?;
    result.set_item("grade", grade)?;
    result.set_item("title", title.unwrap_or_else(|| "None detected".to_string()))?;
    result.set_item("payload_kb", (payload_kb * 100.0).round() / 100.0)?;
    result.set_item("est_3g_load_sec", (est_3g_seconds * 100.0).round() / 100.0)?;
    result.set_item("h1_count", h1_count)?;
    result.set_item("script_count", script_count)?;
    result.set_item("img_total", img_total)?;
    result.set_item("img_missing_alt", img_missing_alt)?;
    result.set_item("has_meta_description", has_meta_desc)?;
    result.set_item("has_mobile_viewport", has_viewport)?;
    result.set_item("recommendations", recommendations)?;

    Ok(result.into())
}

#[pyfunction]
#[allow(clippy::too_many_arguments)]
fn calculate_project_quote(
    py: Python<'_>,
    service_type: &str,
    modules_count: u32,
    plugins_count: u32,
    complexity_tier: u32,     // 1 = Standard, 2 = Advanced, 3 = Enterprise
    delivery_weeks: u32,      // Target timeline in weeks
    offline_resilience: bool, // Extra engineering for 3G/offline-first sync
    currency_code: &str,
    vat_rate: f64,
) -> PyResult<PyObject> {
    // 1. Base engineering hours & hourly rate matrix (USD)
    let (base_hours, hourly_rate) = match service_type {
        "web-apps" => (32.0, 18.0),
        "it-consulting" => (12.0, 22.0),
        "seo-audits" => (16.0, 15.0),
        _ => (24.0, 18.0),
    };

    // 2. Scope & Plugin integration hours
    let module_hours = (modules_count.max(1) as f64) * 6.5;
    let plugin_hours = (plugins_count as f64) * 4.5;
    let raw_hours = base_hours + module_hours + plugin_hours;

    // 3. Complexity multiplier (1.0x, 1.35x, 1.85x)
    let complexity_mult = match complexity_tier {
        1 => 1.00,
        2 => 1.35,
        3 => 1.85,
        _ => 1.00,
    };

    // 4. Non-linear timeline urgency & risk matrix
    let ideal_weeks = ((raw_hours * complexity_mult) / 25.0).ceil().max(1.0);
    let target_weeks = (delivery_weeks.max(1)) as f64;
    let urgency_mult = if target_weeks < ideal_weeks {
        let compression = (ideal_weeks - target_weeks) / ideal_weeks;
        1.0 + (compression * 0.45) // Up to +45% rush engineering surcharge
    } else {
        1.0
    };

    // 5. Low-bandwidth / offline-first sync architecture overhead (+12%)
    let resilience_mult = if offline_resilience { 1.12 } else { 1.0 };

    let total_hours = (raw_hours * complexity_mult * resilience_mult).ceil();
    let net_usd = total_hours * hourly_rate * urgency_mult;

    // 6. Currency conversion & regional VAT calculation
    let (symbol, fx_rate) = get_currency_meta(currency_code);
    let net_local = net_usd * fx_rate;
    let clamped_vat = vat_rate.clamp(0.0, 0.50);
    let vat_local = net_local * clamped_vat;
    let gross_local = net_local + vat_local;

    // 7. Milestone split (40% Kickoff, 35% Beta/Staging, 25% Handover)
    let m1_deposit = gross_local * 0.40;
    let m2_staging = gross_local * 0.35;
    let m3_handover = gross_local - (m1_deposit + m2_staging);

    let signature_seed = format!(
        "{}:{}:{}:{}:{:.2}:{}",
        service_type, modules_count, plugins_count, complexity_tier, gross_local, currency_code
    );
    let quote_ref = generate_quote_hash(&signature_seed);

    let result = PyDict::new_bound(py);
    result.set_item("quote_ref", quote_ref)?;
    result.set_item("engine", "proe_nique_engine (Rust PyO3)")?;
    result.set_item("estimated_hours", total_hours as u32)?;
    result.set_item("recommended_weeks", ideal_weeks as u32)?;
    result.set_item("urgency_multiplier", (urgency_mult * 100.0).round() / 100.0)?;
    result.set_item("currency", currency_code)?;
    result.set_item("symbol", symbol)?;
    result.set_item("net_usd", (net_usd * 100.0).round() / 100.0)?;
    result.set_item("net_local", (net_local * 100.0).round() / 100.0)?;
    result.set_item("vat_local", (vat_local * 100.0).round() / 100.0)?;
    result.set_item("gross_local", (gross_local * 100.0).round() / 100.0)?;
    result.set_item("milestone_deposit_40", (m1_deposit * 100.0).round() / 100.0)?;
    result.set_item("milestone_staging_35", (m2_staging * 100.0).round() / 100.0)?;
    result.set_item("milestone_handover_25", (m3_handover * 100.0).round() / 100.0)?;

    Ok(result.into())
}

#[pymodule]
fn proe_nique_engine(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(calculate_project_quote, m)?)?;
    m.add_function(wrap_pyfunction!(analyze_html_seo, m)?)?;
    Ok(())
}


