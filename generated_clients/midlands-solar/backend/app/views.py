from django.conf import settings
from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(['GET'])
def site_manifest(request):
    return Response(settings.PROE_MANIFEST)
