from django.shortcuts import render

from .api import ApiUnavailable


class ApiUnavailableMiddleware:
    """Menampilkan halaman yang jelas, bukan error 500, saat backend tidak bisa dihubungi."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, exception):
        if isinstance(exception, ApiUnavailable):
            return render(request, "dashboard/unavailable.html", status=503)
