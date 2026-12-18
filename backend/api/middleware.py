from django.http import HttpResponse

class ProePluginCorsMiddleware:
    """
    Lightweight CORS middleware allowing external client websites to load
    and interact with Proe-Core universal plugins (/api/plugins/*).
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/api/plugins/') and request.method == 'OPTIONS':
            response = HttpResponse(status=204)
        else:
            response = self.get_response(request)

        if request.path.startswith('/api/plugins/') or request.path.startswith('/static/'):
            response['Access-Control-Allow-Origin'] = '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type'

        return response
