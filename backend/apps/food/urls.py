from django.urls import path

from .views import AdminRestaurantListView, RestaurantDetailView, RestaurantListView, RestaurantMenuView

urlpatterns = [
    path("admin/restaurants/", AdminRestaurantListView.as_view(), name="admin-restaurant-list"),
    path("restaurants/", RestaurantListView.as_view(), name="restaurant-list"),
    path("restaurants/<int:pk>/", RestaurantDetailView.as_view(), name="restaurant-detail"),
    path("restaurants/<int:restaurant_id>/menu/", RestaurantMenuView.as_view(), name="restaurant-menu"),
]
