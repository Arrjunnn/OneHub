from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    OneHubTokenObtainPairSerializer,
    RegisterSerializer,
    UserSerializer,
)
from .admin_serializers import AdminUserSerializer
from .permissions import IsAdmin

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(TokenObtainPairView):
    serializer_class = OneHubTokenObtainPairSerializer


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class AdminUserListView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdmin]
    queryset = User.objects.all().prefetch_related("user_roles__role").order_by("-date_joined")


class AdminUserStatusView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, user_id):
        user = get_object_or_404(User, id=user_id)
        if user == request.user:
            return Response({"detail": "You cannot deactivate your own admin account."}, status=status.HTTP_400_BAD_REQUEST)
        user.is_active = bool(request.data.get("is_active", False))
        user.save(update_fields=["is_active"])
        return Response(AdminUserSerializer(user).data)