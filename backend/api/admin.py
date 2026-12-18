import csv
from django.contrib import admin
from django.db.models import Sum
from django.http import HttpResponse
from .models import (
    ProjectQuote,
    ChronosBooking,
    MobileWaitlist,
    ClientInquiry,
    PaymentIntent,
    PluginLicense,
)

admin.site.site_header = "proe-nique inc — SADC Operations Console"
admin.site.site_title = "proe-nique Admin"
admin.site.index_title = "Quotes, Bookings, Payments, Licenses & Waitlist"

def export_as_csv(modeladmin, request, queryset):
    meta = modeladmin.model._meta
    field_names = [field.name for field in meta.fields]
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = f'attachment; filename=proe_nique_{meta.model_name}s.csv'
    writer = csv.writer(response)
    writer.writerow(field_names)
    for obj in queryset:
        writer.writerow([getattr(obj, field) for field in field_names])
    return response

export_as_csv.short_description = "Export selected rows to CSV"

@admin.register(ProjectQuote)
class ProjectQuoteAdmin(admin.ModelAdmin):
    list_display = ('quote_ref', 'service_type', 'currency', 'gross_local', 'estimated_hours', 'client_email', 'created_at')
    list_filter = ('service_type', 'currency', 'offline_resilience')
    search_fields = ('quote_ref', 'client_email')
    readonly_fields = ('quote_ref', 'created_at')
    actions = [export_as_csv]

@admin.register(ChronosBooking)
class ChronosBookingAdmin(admin.ModelAdmin):
    list_display = ('booking_code', 'date', 'slot_cat', 'client_name', 'topic', 'confirmed')
    list_filter = ('date', 'slot_cat', 'topic', 'confirmed')
    search_fields = ('booking_code', 'client_name', 'topic')
    actions = [export_as_csv]

@admin.register(MobileWaitlist)
class MobileWaitlistAdmin(admin.ModelAdmin):
    list_display = ('pass_code', 'full_name', 'email', 'platform_interest', 'country', 'created_at')
    list_filter = ('platform_interest', 'country')
    search_fields = ('pass_code', 'full_name', 'email')
    actions = [export_as_csv]

@admin.register(ClientInquiry)
class ClientInquiryAdmin(admin.ModelAdmin):
    list_display = ('ticket_code', 'full_name', 'contact_info', 'service_interest', 'resolved', 'created_at')
    list_filter = ('service_interest', 'resolved')
    search_fields = ('ticket_code', 'full_name', 'contact_info', 'message')
    actions = [export_as_csv]

@admin.register(PaymentIntent)
class PaymentIntentAdmin(admin.ModelAdmin):
    list_display = ('payment_ref', 'payer_name', 'method', 'currency', 'amount', 'status', 'created_at')
    list_filter = ('method', 'currency', 'status')
    search_fields = ('payment_ref', 'payer_name', 'payer_phone_or_email', 'merchant_ref')
    list_editable = ('status',)
    actions = [export_as_csv]

@admin.register(PluginLicense)
class PluginLicenseAdmin(admin.ModelAdmin):
    list_display = ('domain', 'tier', 'api_key', 'request_hits', 'active', 'client_email')
    list_filter = ('tier', 'active')
    search_fields = ('domain', 'client_email', 'api_key')
    list_editable = ('tier', 'active')
    actions = [export_as_csv]

_original_index = admin.site.index

def custom_admin_index(request, extra_context=None):
    extra_context = extra_context or {}
    locked_quotes = ProjectQuote.objects.exclude(client_email="")
    pipeline_usd = locked_quotes.aggregate(total=Sum('net_usd'))['total'] or 0

    extra_context['proe_stats'] = {
        'total_quotes': ProjectQuote.objects.count(),
        'locked_quotes': locked_quotes.count(),
        'pipeline_usd': f"{pipeline_usd:,.2f}",
        'bookings_count': ChronosBooking.objects.count(),
        'waitlist_count': MobileWaitlist.objects.count(),
        'open_inquiries': ClientInquiry.objects.filter(resolved=False).count(),
    }
    return _original_index(request, extra_context=extra_context)

admin.site.index = custom_admin_index
