from django.contrib import admin
from django.urls import path, re_path
from django.views.generic import TemplateView
from app.views import site_manifest

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/manifest/', site_manifest),
    re_path(r'^(?!api/|static/|admin).*$', TemplateView.as_view(template_name='index.html')),
]
