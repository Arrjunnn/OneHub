from django.db.models import Q
from rest_framework import generics, permissions

from .models import MenuItem, Restaurant
from apps.authentication.permissions import IsAdmin
from .serializers import AdminRestaurantSerializer, MenuItemSerializer, RestaurantDetailSerializer, RestaurantListSerializer


class RestaurantListView(generics.ListAPIView):
    serializer_class = RestaurantListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Restaurant.objects.filter(is_active=True).select_related("provider")
        search = self.request.query_params.get("search", "").strip()
        cuisine = self.request.query_params.get("cuisine", "").strip()
        vegetarian = self.request.query_params.get("vegetarian")
        if search:
            queryset = queryset.filter(Q(name__icontains=search) | Q(cuisine__icontains=search) | Q(categories__items__name__icontains=search)).distinct()
        if cuisine:
            queryset = queryset.filter(cuisine__icontains=cuisine)
        if vegetarian == "true":
            queryset = queryset.filter(vegetarian_available=True)
        return queryset.order_by("-rating", "name")


class RestaurantDetailView(generics.RetrieveAPIView):
    queryset = Restaurant.objects.filter(is_active=True).prefetch_related("categories__items__variants", "categories__items__addons")
    serializer_class = RestaurantDetailSerializer
    permission_classes = [permissions.IsAuthenticated]


class RestaurantMenuView(generics.ListAPIView):
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return MenuItem.objects.filter(category__restaurant_id=self.kwargs["restaurant_id"], is_available=True).select_related("category").prefetch_related("variants", "addons")


class AdminRestaurantListView(generics.ListAPIView):
    serializer_class = AdminRestaurantSerializer
    permission_classes = [IsAdmin]
    queryset = Restaurant.objects.select_related("provider__user").order_by("name")
