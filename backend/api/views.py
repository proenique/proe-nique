import urllib.request
import urllib.error
from urllib.parse import urlparse
from datetime import datetime, timezone, timedelta
import proe_nique_engine
from django.db import IntegrityError
from django.views.generic import TemplateView
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import ProjectQuote, ChronosBooking, MobileWaitlist

PULSE_MESSAGES = [
    {
        "id": "msg-init-1",
        "sender": "Proe-Nique Desk (Gweru/Harare)",
        "text": "Welcome to proe-nique inc! Ask about custom web apps, Rust integrations, or universal SADC plugins.",
        "timestamp": "CAT 09:00",
        "status": "DELIVERED"
    }
]

class SPAIndexView(TemplateView):
    template_name = "index.html"

@api_view(['GET'])
def services_catalog(request):
    services = [
        {
            "id": "web-apps",
            "code": "PNQ-01",
            "title": "Custom Web Applications",
            "status": "ACTIVE",
            "tagline": "Data-light, resilient web platforms built for Southern African networks.",
            "deliverables": [
                "High-speed Django & Rust backends",
                "Zero-bloat TypeScript frontends (<50KB payload)",
                "Plug-and-play Proe-Core universal widgets"
            ],
            "starting_usd": 450
        },
        {
            "id": "it-consulting",
            "code": "PNQ-02",
            "title": "IT Systems & Infrastructure Consulting",
            "status": "ACTIVE",
            "tagline": "Hardware optimization, Linux server hardening, and hybrid cloud architecture.",
            "deliverables": [
                "Legacy hardware & 32/64-bit Linux optimization",
                "Low-bandwidth network routing & offline-first sync",
                "Automated backup & zero-downtime deployment pipelines"
            ],
            "starting_usd": 120
        },
        {
            "id": "seo-audits",
            "code": "PNQ-03",
            "title": "Technical SEO & Speed Engineering",
            "status": "ACTIVE",
            "tagline": "Dominate regional search rankings with sub-second mobile load times.",
            "deliverables": [
                "Deep DOM & asset compression audits",
                "SADC regional search indexing & schema markup",
                "Core Web Vitals optimization for 3G/4G devices"
            ],
            "starting_usd": 180
        },
        {
            "id": "mobile-dev",
            "code": "PNQ-04",
            "title": "Cross-Platform Mobile Development",
            "status": "COMING SOON",
            "tagline": "Native-grade Android & iOS apps engineered for offline resilience.",
            "deliverables": [
                "Local-first SQLite mobile sync",
                "Mobile money & regional payment gateway hooks",
                "Early-access partner waitlist open"
            ],
            "starting_usd": None
        }
    ]
    return Response({
        "brand": "proe-nique inc",
        "region": "Southern Africa (SADC)",
        "services": services
    })

@api_view(['GET'])
def plugin_calc_rates(request):
    return Response({
        "plugin": "Proe-Calc Universal",
        "version": "1.0.0",
        "base": "USD",
        "currencies": {
            "USD": {"name": "US Dollar", "symbol": "$", "rate": 1.00},
            "ZWG": {"name": "Zimbabwe Gold", "symbol": "ZiG", "rate": 26.58},
            "ZAR": {"name": "South African Rand", "symbol": "R", "rate": 17.60},
            "BWP": {"name": "Botswana Pula", "symbol": "P", "rate": 13.55},
            "ZMW": {"name": "Zambian Kwacha", "symbol": "ZK", "rate": 21.68},
            "MWK": {"name": "Malawian Kwacha", "symbol": "MK", "rate": 1734.00},
            "NAD": {"name": "Namibian Dollar", "symbol": "N$", "rate": 17.60},
            "MZN": {"name": "Mozambican Metical", "symbol": "MT", "rate": 63.90}
        },
        "tax_presets": [
            {"id": "zw-15", "label": "Zimbabwe Standard VAT (15%)", "rate": 0.15},
            {"id": "zw-155", "label": "Zimbabwe ZIMRA 2026 VAT (15.5%)", "rate": 0.155},
            {"id": "za-15", "label": "South Africa / Namibia VAT (15%)", "rate": 0.15},
            {"id": "zm-16", "label": "Zambia / Mozambique VAT (16%)", "rate": 0.16},
            {"id": "bw-14", "label": "Botswana VAT (14%)", "rate": 0.14},
            {"id": "none", "label": "Tax Exempt / Export (0%)", "rate": 0.00}
        ]
    })

@api_view(['POST'])
def compute_heavy_quote(request):
    data = request.data
    try:
        service_type = str(data.get('service_type', 'web-apps'))
        modules_count = int(data.get('modules_count', 3))
        plugins_count = int(data.get('plugins_count', 1))
        complexity_tier = int(data.get('complexity_tier', 1))
        delivery_weeks = int(data.get('delivery_weeks', 4))
        offline_resilience = bool(data.get('offline_resilience', True))
        currency_code = str(data.get('currency_code', 'USD')).upper()
        vat_rate = float(data.get('vat_rate', 0.15))
        client_email = str(data.get('client_email', '')).strip()

        quote = proe_nique_engine.calculate_project_quote(
            service_type=service_type,
            modules_count=modules_count,
            plugins_count=plugins_count,
            complexity_tier=complexity_tier,
            delivery_weeks=delivery_weeks,
            offline_resilience=offline_resilience,
            currency_code=currency_code,
            vat_rate=vat_rate,
        )

        # Persist quote in SQLite (update email if client locks in the quote)
        obj, _ = ProjectQuote.objects.update_or_create(
            quote_ref=quote['quote_ref'],
            defaults={
                'service_type': service_type,
                'modules_count': modules_count,
                'plugins_count': plugins_count,
                'complexity_tier': complexity_tier,
                'delivery_weeks': delivery_weeks,
                'offline_resilience': offline_resilience,
                'currency': currency_code,
                'net_usd': quote['net_usd'],
                'gross_local': quote['gross_local'],
                'estimated_hours': quote['estimated_hours'],
            }
        )
        if client_email:
            obj.client_email = client_email
            obj.save(update_fields=['client_email'])
            quote['saved_for_email'] = client_email

        return Response(quote, status=status.HTTP_200_OK)
    except (ValueError, TypeError) as exc:
        return Response({"error": f"Invalid matrix parameter: {exc}"}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def run_seo_audit(request):
    raw_url = str(request.data.get('url', '')).strip()
    if not raw_url:
        return Response({"error": "Please enter a valid URL (e.g., https://example.co.zw)."}, status=400)

    if not raw_url.startswith(('http://', 'https://')):
        raw_url = 'https://' + raw_url

    parsed = urlparse(raw_url)
    if not parsed.netloc:
        return Response({"error": "Invalid URL format."}, status=400)

    try:
        req = urllib.request.Request(
            raw_url,
            headers={'User-Agent': 'ProeNique-SEO-Bot/1.0 (+https://proe-nique.co.zw)'}
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            raw_bytes = resp.read(1_572_864)
            html_text = raw_bytes.decode('utf-8', errors='replace')

        audit_report = proe_nique_engine.analyze_html_seo(raw_url, html_text)
        return Response(audit_report, status=200)
    except urllib.error.HTTPError as e:
        return Response({"error": f"Target server returned HTTP {e.code}."}, status=400)
    except urllib.error.URLError as e:
        return Response({"error": f"Could not reach site: {e.reason}"}, status=400)
    except Exception as e:
        return Response({"error": f"Audit failed: {str(e)}"}, status=400)

@api_view(['GET', 'POST'])
def plugin_chronos(request):
    cat_tz = timezone(timedelta(hours=2))
    now_cat = datetime.now(cat_tz)

    sadc_holidays = {
        "01-01": "New Year's Day (SADC)",
        "02-21": "Robert Gabriel Mugabe National Youth Day (ZW)",
        "03-21": "Human Rights Day (ZA) / Independence Day (NA)",
        "04-18": "Zimbabwe Independence Day (ZW)",
        "04-27": "Freedom Day (ZA)",
        "05-01": "Workers' Day (SADC)",
        "05-25": "Africa Day (SADC)",
        "08-10": "Heroes' Day (ZW)",
        "08-11": "Defence Forces Day (ZW)",
        "09-30": "Botswana Day (BW)",
        "10-24": "Zambia Independence Day (ZM)",
        "12-22": "National Unity Day (ZW)",
        "12-25": "Christmas Day (SADC)",
        "12-26": "Boxing / Goodwill Day (SADC)"
    }

    if request.method == 'POST':
        date_str = str(request.data.get('date', '')).strip()
        slot = str(request.data.get('slot', '')).strip()
        client_name = str(request.data.get('client_name', 'Guest')).strip()
        topic = str(request.data.get('topic', 'Consultation')).strip()

        if not date_str or not slot:
            return Response({"error": "Date and time slot are required."}, status=400)

        mm_dd = date_str[5:10] if len(date_str) >= 10 else ""
        if mm_dd in sadc_holidays:
            return Response({
                "error": f"Blocked: {date_str} is {sadc_holidays[mm_dd]}. Choose a business day."
            }, status=400)

        booking_code = f"CHR-{abs(hash(date_str + slot + client_name)) % 100000:05d}"
        try:
            ChronosBooking.objects.create(
                booking_code=booking_code,
                client_name=client_name,
                date=date_str,
                slot_cat=slot,
                topic=topic
            )
        except IntegrityError:
            return Response({
                "error": f"Slot {slot} on {date_str} is already booked. Please choose another time."
            }, status=409)

        return Response({
            "status": "CONFIRMED",
            "booking_code": booking_code,
            "date": date_str,
            "slot_cat": slot,
            "client_name": client_name,
            "topic": topic
        }, status=201)

    return Response({
        "plugin": "Proe-Chronos SADC Calendar",
        "timezone": "CAT / SAST (UTC+2)",
        "server_time_cat": now_cat.strftime("%Y-%m-%d %H:%M CAT"),
        "holidays": sadc_holidays,
        "slots": ["09:00 CAT", "11:00 CAT", "14:00 CAT", "16:00 CAT"]
    })

@api_view(['GET', 'POST'])
def plugin_pulse_chat(request):
    cat_tz = timezone(timedelta(hours=2))
    now_str = datetime.now(cat_tz).strftime("CAT %H:%M")

    if request.method == 'POST':
        sender = str(request.data.get('sender', 'Visitor')).strip()[:40]
        text = str(request.data.get('text', '')).strip()[:400]
        client_msg_id = str(request.data.get('id', f"msg-{len(PULSE_MESSAGES)+1}"))

        if not text:
            return Response({"error": "Empty message"}, status=400)

        if not any(m['id'] == client_msg_id for m in PULSE_MESSAGES):
            PULSE_MESSAGES.append({
                "id": client_msg_id,
                "sender": sender or "Visitor",
                "text": text,
                "timestamp": now_str,
                "status": "DELIVERED"
            })
            PULSE_MESSAGES.append({
                "id": f"bot-{client_msg_id}",
                "sender": "Proe-Pulse AutoDesk",
                "text": f"Received ({now_str}): Our Gweru/Harare engineering team logged '{text[:45]}...'.",
                "timestamp": now_str,
                "status": "DELIVERED"
            })
            del PULSE_MESSAGES[:-30]

        return Response({"synced": True, "messages": PULSE_MESSAGES}, status=200)

    return Response({"messages": PULSE_MESSAGES}, status=200)

@api_view(['POST'])
def join_mobile_waitlist(request):
    """
    Saves early-access signups for PNQ-04 Cross-Platform Mobile Development into SQLite.
    """
    full_name = str(request.data.get('full_name', '')).strip()
    email = str(request.data.get('email', '')).strip().lower()
    platform = str(request.data.get('platform_interest', 'Android + iOS')).strip()
    country = str(request.data.get('country', 'Zimbabwe')).strip()

    if not full_name or not email or '@' not in email:
        return Response({"error": "Valid full name and email address are required."}, status=400)

    existing = MobileWaitlist.objects.filter(email=email).first()
    if existing:
        return Response({
            "status": "ALREADY_REGISTERED",
            "pass_code": existing.pass_code,
            "message": f"You are already on the priority list! Pass: {existing.pass_code}"
        }, status=200)

    pass_code = f"MOB-{abs(hash(email)) % 100000:05d}"
    entry = MobileWaitlist.objects.create(
        pass_code=pass_code,
        full_name=full_name,
        email=email,
        platform_interest=platform,
        country=country
    )
    return Response({
        "status": "REGISTERED",
        "pass_code": entry.pass_code,
        "message": f"Priority Beta Pass issued: {entry.pass_code}"
    }, status=201)

@api_view(['POST'])
def submit_client_inquiry(request):
    from .models import ClientInquiry
    full_name = str(request.data.get('full_name', '')).strip()
    contact_info = str(request.data.get('contact_info', '')).strip()
    service_interest = str(request.data.get('service_interest', 'Custom Web App')).strip()
    message = str(request.data.get('message', '')).strip()

    if not full_name or not contact_info or not message:
        return Response({"error": "Name, WhatsApp/Email contact, and project message are required."}, status=400)

    ticket_code = f"INQ-{abs(hash(full_name + contact_info + message)) % 100000:05d}"
    ClientInquiry.objects.create(
        ticket_code=ticket_code,
        full_name=full_name,
        contact_info=contact_info,
        service_interest=service_interest,
        message=message
    )
    return Response({
        "status": "RECEIVED",
        "ticket_code": ticket_code,
        "message": f"Inquiry logged! Ticket #{ticket_code} — our Gweru/Harare desk will respond on {contact_info}."
    }, status=201)

@api_view(['GET'])
def lookup_reference(request):
    code = str(request.query_params.get('code', '')).strip().upper()
    if not code:
        return Response({"error": "Enter a reference code (e.g., PNQ-..., CHR-..., or INQ-...)."}, status=400)

    if code.startswith('PNQ-'):
        q = ProjectQuote.objects.filter(quote_ref=code).first()
        if not q:
            return Response({"error": f"No quote found matching {code}."}, status=404)
        return Response({
            "type": "PROJECT_QUOTE",
            "ref": q.quote_ref,
            "summary": f"{q.service_type.upper()} • {q.modules_count} modules, {q.plugins_count} plugins",
            "amount": f"{q.currency} {q.gross_local:,.2f} (Base USD ${q.net_usd:,.2f})",
            "meta": f"{q.estimated_hours} hrs • {q.delivery_weeks} weeks • Locked: {q.client_email or 'Unclaimed'}",
            "created_at": q.created_at.strftime("%Y-%m-%d %H:%M")
        })

    if code.startswith('CHR-'):
        b = ChronosBooking.objects.filter(booking_code=code).first()
        if not b:
            return Response({"error": f"No booking found matching {code}."}, status=404)
        return Response({
            "type": "CHRONOS_BOOKING",
            "ref": b.booking_code,
            "summary": f"Consultation: {b.topic} ({b.client_name})",
            "amount": f"{b.date} at {b.slot_cat}",
            "meta": "Status: CONFIRMED (SADC CAT/SAST)",
            "created_at": b.created_at.strftime("%Y-%m-%d %H:%M")
        })

    if code.startswith('INQ-'):
        from .models import ClientInquiry
        inq = ClientInquiry.objects.filter(ticket_code=code).first()
        if not inq:
            return Response({"error": f"No inquiry ticket found matching {code}."}, status=404)
        return Response({
            "type": "CLIENT_INQUIRY",
            "ref": inq.ticket_code,
            "summary": f"{inq.service_interest} — {inq.full_name}",
            "amount": "Status: RESOLVED" if inq.resolved else "Status: IN REVIEW",
            "meta": f"Contact: {inq.contact_info}",
            "created_at": inq.created_at.strftime("%Y-%m-%d %H:%M")
        })

    return Response({"error": "Unrecognized prefix. Use PNQ-..., CHR-..., or INQ-..."}, status=400)

@api_view(['POST'])
def plugin_pay_checkout(request):
    """
    Proe-Pay: Logs SADC mobile money (EcoCash/InnBucks/OneMoney), ZIPIT, or EFT payment intents.
    """
    from .models import PaymentIntent
    payer_name = str(request.data.get('payer_name', '')).strip()
    contact = str(request.data.get('contact', '')).strip()
    method = str(request.data.get('method', 'EcoCash USD/ZWG')).strip()
    currency = str(request.data.get('currency', 'USD')).strip().upper()
    merchant_ref = str(request.data.get('merchant_ref', 'General Order')).strip()

    try:
        amount = float(request.data.get('amount', 0))
    except (ValueError, TypeError):
        return Response({"error": "Invalid payment amount."}, status=400)

    if not payer_name or not contact or amount <= 0:
        return Response({"error": "Payer name, phone/email, and positive amount are required."}, status=400)

    pay_ref = f"PAY-{abs(hash(payer_name + contact + str(amount) + method)) % 1000000:06d}"
    PaymentIntent.objects.update_or_create(
        payment_ref=pay_ref,
        defaults={
            'payer_name': payer_name,
            'payer_phone_or_email': contact,
            'method': method,
            'currency': currency,
            'amount': round(amount, 2),
            'merchant_ref': merchant_ref,
            'status': 'PENDING_VERIFY'
        }
    )

    ussd_map = {
        "EcoCash": "*151*1*1# (Merchant / Send Money)",
        "OneMoney": "*111# (NetOne OneMoney Transfer)",
        "InnBucks": "Open InnBucks App -> Send / Pay Merchant",
        "ZIPIT": "Mobile Banking -> ZIPIT Instant Transfer",
        "SADC EFT": "Standard Cross-Border / Local Bank EFT"
    }
    ussd_hint = next((v for k, v in ussd_map.items() if k.lower() in method.lower()), "*151#")

    return Response({
        "status": "LOGGED",
        "payment_ref": pay_ref,
        "currency": currency,
        "amount": round(amount, 2),
        "method": method,
        "ussd_instruction": ussd_hint,
        "message": f"Payment intent {pay_ref} generated. Complete transfer using reference {pay_ref}."
    }, status=201)

@api_view(['POST'])
def issue_plugin_license(request):
    """
    Proe-Guard: Issues a Rust-signed domain API key for embedding proe-core.js.
    """
    from .models import PluginLicense
    raw_domain = str(request.data.get('domain', '')).strip().lower()
    email = str(request.data.get('client_email', '')).strip().lower()
    tier = str(request.data.get('tier', 'FREE_SADC')).strip().upper()

    clean_domain = raw_domain.replace('https://', '').replace('http://', '').split('/')[0]
    if not clean_domain or '.' not in clean_domain:
        return Response({"error": "Enter a valid domain (e.g., myshop.co.zw)."}, status=400)
    if not email or '@' not in email:
        return Response({"error": "Valid client email is required."}, status=400)

    api_key = proe_nique_engine.generate_plugin_license_key(clean_domain, tier)
    lic, _ = PluginLicense.objects.update_or_create(
        domain=clean_domain,
        defaults={
            'client_email': email,
            'api_key': api_key,
            'tier': tier,
            'active': True
        }
    )
    return Response({
        "domain": lic.domain,
        "tier": lic.tier,
        "api_key": lic.api_key,
        "embed_example": f'<script src="http://127.0.0" data-plugin="calc" data-key="{lic.api_key}" data-theme="dark"></script>'
    }, status=201)

@api_view(['POST'])
def verify_plugin_telemetry(request):
    """
    Proe-Guard: Verifies a client site's Rust key signature and increments hit telemetry.
    """
    from .models import PluginLicense
    domain = str(request.data.get('domain', '')).strip().lower()
    api_key = str(request.data.get('api_key', '')).strip().upper()

    lic = PluginLicense.objects.filter(api_key=api_key, active=True).first()
    if not lic:
        return Response({"verified": False, "status": "UNLICENSED_DEMO"}, status=200)

    is_valid = proe_nique_engine.verify_plugin_license_key(lic.domain, lic.tier, api_key)
    if is_valid:
        lic.request_hits += 1
        lic.save(update_fields=['request_hits'])
    return Response({
        "verified": is_valid,
        "domain": lic.domain,
        "tier": lic.tier,
        "hits": lic.request_hits
    }, status=200)

@api_view(['POST'])
def forge_client_zip(request):
    """
    Generates and downloads a signed DRF + TypeScript + Rust starter .zip repository
    for a new proe-nique inc client website.
    """
    from django.http import HttpResponse
    from .forge import build_client_blueprint_files, package_blueprint_zip

    name = str(request.data.get('project_name', '')).strip()
    slug = str(request.data.get('project_slug', '')).strip().lower().replace(' ', '-')
    domain = str(request.data.get('domain', '')).strip().lower()
    theme = str(request.data.get('theme', 'dark')).strip().lower()
    plugins = request.data.get('plugins', ['calc', 'pay'])

    if not name or not slug or not domain:
        return Response({"error": "Project name, slug, and domain are required."}, status=400)

    hub_url = request.build_absolute_uri('/').rstrip('/')
    sig, files = build_client_blueprint_files(
        project_name=name,
        project_slug=slug,
        domain=domain,
        plugins=plugins if isinstance(plugins, list) else ['calc'],
        theme=theme,
        proe_hub_url=hub_url,
    )
    zip_bytes = package_blueprint_zip(slug, files)

    resp = HttpResponse(zip_bytes, content_type='application/zip')
    resp['Content-Disposition'] = f'attachment; filename={slug}-proe-nique-starter.zip'
    resp['X-Proe-Signature'] = sig
    return resp
