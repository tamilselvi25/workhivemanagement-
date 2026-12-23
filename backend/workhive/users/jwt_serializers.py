from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'email'

    def validate(self, attrs):
        print(f"DEBUG LOGIN REQUEST DATA: {attrs}")
        data = super().validate(attrs)
        
        # Add extra fields involved in login response
        data['user_id'] = self.user.id
        data['full_name'] = self.user.full_name
        data['role'] = self.user.role
        data['email'] = self.user.email
        
        print("DEBUG LOGIN SUCCESS")
        return data
