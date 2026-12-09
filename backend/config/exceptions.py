from rest_framework.views import exception_handler
from rest_framework.response import Response
from django.http import JsonResponse
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        detail = response.data.get("detail", str(exc))
        errors = {k: v for k, v in response.data.items() if k != "detail"}
        response.data = {"detail": detail, "errors": errors if errors else None}
    return response


def handler404(request, exception=None):
    path = request.path
    if path.startswith("/api/"):
        return JsonResponse({"detail": "Not found."}, status=404)
    return JsonResponse(
        {"detail": "Page not found.", "path": path}, status=404
    )


def handler500(request):
    return JsonResponse({"detail": "Internal server error."}, status=500)