from urllib.parse import urlparse
import proe_nique_engine
from django.http import HttpResponse, JsonResponse

class ProePluginCorsMiddleware:
    """
    Handles CORS and enforces Rust-verified PNQ-SIG origin signatures on /api/plugins/*
    so only genuine websites forged by proe-nique inc can execute universal plugins.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def _is_first_party_hub(self, request) -> bool:
        server_host = request.get_host().split(':')[0].lower()
        origin = request.headers.get('Origin', '')
        referer = request.headers.get('Referer', '')

        for header_val in (origin, referer):
            if header_val:
                parsed_host = urlparse(header_val).hostname or ''
                if parsed_host.lower() == server_host:
                    return True
        # Direct same-origin requests without Origin header when Referer matches or local dev
        return not origin and not referer

    def __call__(self, request):
        if request.path.startswith('/api/plugins/') and request.method == 'OPTIONS':
            response = HttpResponse(status=204)
        elif request.path.startswith('/api/plugins/'):
            if not self._is_first_party_hub(request):
                slug = request.headers.get('X-Proe-Slug', '').strip()
                domain = request.headers.get('X-Proe-Domain', '').strip()
                sig = request.headers.get('X-Proe-Signature', '').strip()

                is_genuine = False
                if slug and domain and sig.startswith('PNQ-SIG-'):
                    is_genuine = proe_nique_engine.verify_client_origin(slug, domain, sig)

                if not is_genuine:
                    resp = JsonResponse({
                        "error": "403 Forbidden: This plugin is restricted to genuine websites engineered by proe-nique inc (Invalid or missing PNQ-SIG)."
                    }, status=403)
                    resp['Access-Control-Allow-Origin'] = '*'
                    return resp

            response = self.get_response(request)
        else:
            response = self.get_response(request)

        if request.path.startswith('/api/plugins/') or request.path.startswith('/static/'):
            response['Access-Control-Allow-Origin'] = '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type, X-Proe-Slug, X-Proe-Domain, X-Proe-Signature'

        return response
