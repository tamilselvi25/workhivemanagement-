from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status

from .models import EmployeeFile
from .serializers import EmployeeFileSerializer


# 🔹 Upload File
class UploadEmployeeFileAPIView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        uploaded_file = request.FILES.get('file')

        if not uploaded_file:
            return Response(
                {"error": "File is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        employee_file = EmployeeFile.objects.create(
            user=request.user,
            file=uploaded_file,
            file_name=uploaded_file.name
        )

        serializer = EmployeeFileSerializer(employee_file)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


# 🔹 View My Files
class MyEmployeeFilesAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        files = EmployeeFile.objects.filter(user=request.user)
        serializer = EmployeeFileSerializer(files, many=True)
        return Response(serializer.data)


# 🔹 Delete My File
class DeleteEmployeeFileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            file_obj = EmployeeFile.objects.get(pk=pk, user=request.user)
        except EmployeeFile.DoesNotExist:
            return Response(
                {"error": "File not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        # delete file from storage
        file_obj.file.delete()
        file_obj.delete()

        return Response(
            {"message": "File deleted successfully"},
            status=status.HTTP_200_OK
        )
