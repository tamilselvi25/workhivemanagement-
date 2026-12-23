from rest_framework import serializers
from .models import User

class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'profile_photo',
            'resume',
            'full_name',
            'date_of_birth',
            'tag_code',
            'phone_number',
            'email',
            'password',
            'role',
        ]

    def validate_role(self, value):
        allowed_roles = ['EMPLOYEE', 'MANAGER', 'HR', 'DIRECTOR']
        if value not in allowed_roles:
            raise serializers.ValidationError(
                "Admin can create only Employee, Manager, HR, or Director."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)   # 🔐 password hashing
        user.is_active = True
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'profile_photo',
            'full_name',
            'role',
            'designation',
            'tag_code',
            'date_of_birth',
            'phone_number',
            'email'
        ]

    designation = serializers.SerializerMethodField()

    def get_designation(self, obj):
        if obj.designation:
            return obj.designation
        return obj.get_role_display()


class AdminUserListSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'role',
            'tag_code',
            'email',
            'profile_photo'
        ]

class ManagerProfileSerializer(serializers.ModelSerializer):

    designation = serializers.CharField(source='role', read_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'designation',
            'date_of_birth',
            'tag_code',
            'phone_number',
            'email',
            'profile_photo',
        ]

class ManagerProfileUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'full_name',
            'date_of_birth',
            'phone_number',
            'profile_photo',
        ]

from rest_framework import serializers
from .models import User


class EmployeeProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'role',
            'date_of_birth',
            'tag_code',
            'phone_number',
            'email',
            'profile_photo'
        ]



from rest_framework import serializers
from projects.models import Project


class HRProjectSerializer(serializers.ModelSerializer):
    managed_by = serializers.CharField(source='created_by.full_name', read_only=True)

    class Meta:
        model = Project
        fields = [
            'id',
            'name',
            'status',
            'progress',
            'managed_by',
            'team_size'
        ]

from rest_framework import serializers
from .models import User
from projects.serializers import HRProjectSerializer


class HREmployeeDetailSerializer(serializers.ModelSerializer):
    projects = serializers.SerializerMethodField()
    designation = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'profile_photo',
            'resume',
            'full_name',
            'designation',
            'date_of_birth',
            'tag_code',
            'phone_number',
            'email',
            'projects'
        ]

    def get_projects(self, obj):
        from projects.models import Project
        # Fetch projects where the user is a member of the assigned team
        projects = Project.objects.filter(team__members=obj)
        return HRProjectSerializer(projects, many=True).data

    def get_designation(self, obj):
        if obj.designation:
            return obj.designation
        return obj.get_role_display()

class HREmployeeListSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'profile_photo',
            'full_name',
            'phone_number',
            'email',
            'role'
        ]
class UserListSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'profile_photo',
            'full_name',
            'email',
            'role',
        ]

from rest_framework import serializers
from .models import User

class UserUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = [
            'profile_photo',
            'resume',
            'full_name',
            'date_of_birth',
            'tag_code',
            'phone_number',
            'email',
            'role',
            'is_active',
            'password',  # Added password
        ]

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance
