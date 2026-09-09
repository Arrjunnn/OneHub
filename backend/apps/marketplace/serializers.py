from rest_framework import serializers
from .models import Booking, Order, Service, ServiceCategory, UserAction


class ServiceCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceCategory
        fields = "__all__"


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = "__all__"
        read_only_fields = ("provider", "created_at", "updated_at")


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = "__all__"
        read_only_fields = ("user", "status", "total_amount", "created_at", "updated_at")

    def validate_service(self, service):
        if not service.is_active:
            raise serializers.ValidationError("This service is not currently available.")
        return service

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        validated_data["total_amount"] = validated_data["service"].price * validated_data.get("quantity", 1)
        return super().create(validated_data)


class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = "__all__"
        read_only_fields = ("user", "status", "created_at", "updated_at")


class UserActionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserAction
        fields = "__all__"
        read_only_fields = ("user", "created_at")

    def validate(self, attrs):
        user = self.context["request"].user
        for name in ("booking", "order"):
            obj = attrs.get(name)
            if obj is not None and obj.user_id != user.id:
                raise serializers.ValidationError({name: "You can only reference your own records."})
        return attrs
