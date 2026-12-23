from rest_framework_simplejwt.views import TokenObtainPairView
from .jwt_serializers import EmailTokenObtainPairSerializer
from rest_framework.response import Response
from rest_framework import status

from rest_framework.permissions import AllowAny

class EmailTokenObtainPairView(TokenObtainPairView):
    permission_classes = [AllowAny]
    serializer_class = EmailTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        try:
            print("\n=== DEBUG LOGIN START ===")
            # Debug raw body
            try:
                print(f"Raw Body: {request.body.decode('utf-8')}")
            except:
                print("Could not decode raw body")

            print(f"Request Data: {request.data}")
            
            # Simple check
            if 'email' not in request.data or 'password' not in request.data:
                return Response({"error": "Missing email or password"}, status=400)

            return super().post(request, *args, **kwargs)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({"server_error": str(e)}, status=500)
