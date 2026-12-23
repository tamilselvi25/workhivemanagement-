from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .utils import SimpleRAG

class ChatbotAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        Endpoint to handle chat queries.
        Payload: { "query": "how to apply leave?" }
        """
        query = request.data.get("query")
        
        if not query:
            return Response({"error": "Query is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        rag_system = SimpleRAG()
        response_text = rag_system.generate_response(query)
        
        return Response({
            "query": query,
            "response": response_text
        }, status=status.HTTP_200_OK)
