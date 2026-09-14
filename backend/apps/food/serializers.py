from rest_framework import serializers

from .models import MenuCategory, MenuItem, MenuItemAddon, MenuItemVariant, Restaurant


class MenuItemVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItemVariant
        fields = ["id", "name", "price_delta", "is_available"]


class MenuItemAddonSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItemAddon
        fields = ["id", "name", "price", "is_available"]


class MenuItemSerializer(serializers.ModelSerializer):
    variants = MenuItemVariantSerializer(many=True, read_only=True)
    addons = MenuItemAddonSerializer(many=True, read_only=True)
    restaurant_id = serializers.IntegerField(source="category.restaurant_id", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = MenuItem
        fields = ["id", "restaurant_id", "category", "category_name", "name", "description", "price", "preparation_minutes", "is_vegetarian", "is_available", "variants", "addons"]


class MenuCategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)

    class Meta:
        model = MenuCategory
        fields = ["id", "name", "sort_order", "items"]


class RestaurantListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = ["id", "name", "description", "cuisine", "address", "city", "rating", "delivery_minutes", "price_for_two", "is_open", "vegetarian_available"]


class RestaurantDetailSerializer(RestaurantListSerializer):
    categories = MenuCategorySerializer(many=True, read_only=True)

    class Meta(RestaurantListSerializer.Meta):
        fields = RestaurantListSerializer.Meta.fields + ["categories"]


class AdminRestaurantSerializer(RestaurantListSerializer):
    provider_email = serializers.EmailField(source="provider.user.email", read_only=True)

    class Meta(RestaurantListSerializer.Meta):
        fields = RestaurantListSerializer.Meta.fields + ["provider", "provider_email", "is_active"]
