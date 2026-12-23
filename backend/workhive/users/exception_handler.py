from rest_framework.views import exception_handler
from rest_framework.response import Response

def custom_exception_handler(exc, context):
    # Call REST framework's default exception handler first
    response = exception_handler(exc, context)

    # If response is None, it's a standard Django exception (500, etc.)
    if response is None:
        return Response({
            "error": "Server Error",
            "detail": str(exc)
        }, status=500)

    return response
