from django.db import models

class ProjectQuote(models.Model):
    quote_ref = models.CharField(max_length=32, unique=True)
    client_email = models.EmailField(blank=True, default="")
    service_type = models.CharField(max_length=40)
    modules_count = models.PositiveIntegerField(default=1)
    plugins_count = models.PositiveIntegerField(default=0)
    complexity_tier = models.PositiveIntegerField(default=1)
    delivery_weeks = models.PositiveIntegerField(default=4)
    offline_resilience = models.BooleanField(default=True)
    currency = models.CharField(max_length=8, default="USD")
    net_usd = models.DecimalField(max_digits=12, decimal_places=2)
    gross_local = models.DecimalField(max_digits=14, decimal_places=2)
    estimated_hours = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.quote_ref} ({self.service_type} - {self.currency} {self.gross_local})"

class ChronosBooking(models.Model):
    booking_code = models.CharField(max_length=20, unique=True)
    client_name = models.CharField(max_length=120)
    date = models.CharField(max_length=16)
    slot_cat = models.CharField(max_length=24)
    topic = models.CharField(max_length=120)
    confirmed = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']
        unique_together = ('date', 'slot_cat')

    def __str__(self):
        return f"{self.booking_code} | {self.date} {self.slot_cat} - {self.client_name}"

class MobileWaitlist(models.Model):
    pass_code = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    platform_interest = models.CharField(max_length=40, default="Android + iOS")
    country = models.CharField(max_length=60, default="Zimbabwe")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.pass_code} - {self.full_name} ({self.country})"

class ClientInquiry(models.Model):
    ticket_code = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=120)
    contact_info = models.CharField(max_length=120)
    service_interest = models.CharField(max_length=60, default="Custom Web App")
    message = models.TextField()
    resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.ticket_code} - {self.full_name} ({self.service_interest})"

class PaymentIntent(models.Model):
    payment_ref = models.CharField(max_length=24, unique=True)
    payer_name = models.CharField(max_length=120)
    payer_phone_or_email = models.CharField(max_length=120)
    method = models.CharField(max_length=40)
    currency = models.CharField(max_length=8, default="USD")
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    merchant_ref = models.CharField(max_length=80, blank=True, default="")
    status = models.CharField(max_length=24, default="PENDING_VERIFY")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.payment_ref} | {self.method} {self.currency} {self.amount} ({self.status})"

class PluginLicense(models.Model):
    domain = models.CharField(max_length=180, unique=True)
    client_email = models.EmailField()
    api_key = models.CharField(max_length=64, unique=True)
    tier = models.CharField(max_length=24, default="FREE_SADC")
    active = models.BooleanField(default=True)
    request_hits = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-request_hits', '-created_at']

    def __str__(self):
        return f"{self.domain} [{self.tier}] - {self.request_hits} hits"
