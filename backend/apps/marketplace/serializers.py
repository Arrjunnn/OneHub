from rest_framework import serializers
from .models import Booking, Order, Review, Service, ServiceCategory, UserAction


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

    def validate_payment_method(self, value):
        if value not in {"cash_on_delivery", "unavailable"}:
            raise serializers.ValidationError("Only cash on delivery is currently available.")
        return value


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = "__all__"
        read_only_fields = ("user", "created_at")

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def create(self, validated_data):
        return Review.objects.update_or_create(
            user=self.context["request"].user,
            service=validated_data["service"],
            defaults={"rating": validated_data["rating"], "comment": validated_data.get("comment", "")},
        )[0]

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
