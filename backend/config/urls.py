from django.contrib import admin
from django.urls import path, re_path
from django.views.generic import RedirectView, TemplateView
from api.views import (
    SPAIndexView,
    services_catalog,
    plugin_calc_rates,
    compute_heavy_quote,
    run_seo_audit,
    plugin_chronos,
    plugin_pulse_chat,
    join_mobile_waitlist,
    submit_client_inquiry,
    lookup_reference,
    plugin_pay_checkout,
    issue_plugin_license,
    verify_plugin_telemetry,
    forge_client_zip,
)

urlpatterns = [
    path('admin', RedirectView.as_view(url='/admin/', permanent=True)),
    path('admin/', admin.site.urls),
    path('sw.js', TemplateView.as_view(template_name='sw.js', content_type='application/javascript'), name='service-worker'),
    path('api/services/', services_catalog, name='services-catalog'),
    path('api/plugins/calc/rates/', plugin_calc_rates, name='plugin-calc-rates'),
    path('api/plugins/chronos/', plugin_chronos, name='plugin-chronos'),
    path('api/plugins/pulse/', plugin_pulse_chat, name='plugin-pulse'),
    path('api/plugins/pay/', plugin_pay_checkout, name='plugin-pay'),
    path('api/guard/issue/', issue_plugin_license, name='guard-issue'),
    path('api/guard/verify/', verify_plugin_telemetry, name='guard-verify'),
    path('api/forge/generate/', forge_client_zip, name='forge-client-zip'),
    path('api/quote/calculate/', compute_heavy_quote, name='compute-heavy-quote'),
    path('api/seo/audit/', run_seo_audit, name='run-seo-audit'),
    path('api/waitlist/mobile/', join_mobile_waitlist, name='join-mobile-waitlist'),
    path('api/inquiry/', submit_client_inquiry, name='submit-client-inquiry'),
    path('api/lookup/', lookup_reference, name='lookup-reference'),
    re_path(r'^(?!api/|static/|admin).*$', SPAIndexView.as_view(), name='spa-shell'),
]
