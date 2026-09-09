from rest_framework import permissions, viewsets
from .models import Booking, Order, Service, ServiceCategory, UserAction
from .serializers import (BookingSerializer, OrderSerializer, ServiceCategorySerializer,
                          ServiceSerializer, UserActionSerializer)


class ServiceCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ServiceCategory.objects.filter(is_active=True)
    serializer_class = ServiceCategorySerializer
    permission_classes = [permissions.AllowAny]


class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.filter(is_active=True).select_related("category", "provider")
    serializer_class = ServiceSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        provider = getattr(self.request.user, "provider_profile", None)
        serializer.save(provider=provider)

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get("category")
        if category:
            queryset = queryset.filter(category__slug=category)
        return queryset


class UserOwnedViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    owner_field = "user"

    def get_queryset(self):
        return self.queryset.filter(**{self.owner_field: self.request.user})


class BookingViewSet(UserOwnedViewSet):
    queryset = Booking.objects.select_related("service", "service__category")
    serializer_class = BookingSerializer


class OrderViewSet(UserOwnedViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer


class UserActionViewSet(UserOwnedViewSet):
    queryset = UserAction.objects.select_related("service", "booking", "order")
    serializer_class = UserActionSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
