from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from apps.users.models import CustomerProfile, ProviderProfile, Role, UserRole


User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={"input_type": "password"},
    )
    account_type = serializers.ChoiceField(
        choices=("customer", "provider"),
        write_only=True,
        default="customer",
    )
    business_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    business_address = serializers.CharField(write_only=True, required=False, allow_blank=True)
    city = serializers.CharField(write_only=True, required=False, allow_blank=True)
    experience = serializers.IntegerField(write_only=True, required=False, min_value=0)
    description = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "email", "password", "first_name", "last_name", "phone",
            "account_type", "business_name", "business_address", "city",
            "experience", "description",
        ]

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        if User.objects.filter(email__iexact=attrs["email"]).exists():
            raise serializers.ValidationError(
                {"email": "An account with this email already exists."}
            )
        if attrs.get("account_type") == "provider":
            for field in ("business_name", "business_address", "city"):
                if not attrs.get(field):
                    raise serializers.ValidationError(
                        {field: "This field is required for provider registration."}
                    )
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        password = validated_data.pop("password")
        account_type = validated_data.pop("account_type", "customer")
        provider_fields = {
            field: validated_data.pop(field, "")
            for field in (
                "business_name", "business_address", "city",
                "experience", "description",
            )
        }
        user = User.objects.create_user(
            username=validated_data["email"],
            password=password,
            **validated_data,
        )
        role_name = (
            Role.RoleType.PROVIDER
            if account_type == "provider"
            else Role.RoleType.CUSTOMER
        )
        if account_type == "provider":
            ProviderProfile.objects.create(user=user, **provider_fields)
        else:
            CustomerProfile.objects.create(user=user)
        role, _ = Role.objects.get_or_create(
            name=role_name,
            defaults={"description": f"OneHub {role_name} account."},
        )
        UserRole.objects.get_or_create(user=user, role=role)
        return user


class UserSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    customer_profile = serializers.SerializerMethodField()
    provider_profile = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name", "phone", "avatar_data", "date_joined",
            "roles", "customer_profile", "provider_profile",
        ]
        read_only_fields = [
            "id", "email", "date_joined", "roles",
            "customer_profile", "provider_profile",
        ]

    def get_roles(self, obj):
        return list(
            obj.user_roles.filter(role__is_active=True)
            .values_list("role__name", flat=True)
        )

    def get_customer_profile(self, obj):
        try:
            profile = obj.customer_profile
        except CustomerProfile.DoesNotExist:
            return None
        return {
            "id": profile.id,
            "address": profile.address,
            "city": profile.city,
            "date_of_birth": profile.date_of_birth,
            "preferences": profile.preferences,
        }

    def get_provider_profile(self, obj):
        try:
            profile = obj.provider_profile
        except ProviderProfile.DoesNotExist:
            return None
        return {
            "id": profile.id,
            "business_name": profile.business_name,
            "business_address": profile.business_address,
            "city": profile.city,
            "verification_status": profile.verification_status,
            "experience": profile.experience,
            "description": profile.description,
        }


class OneHubTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        identifier = attrs.get(self.username_field, "").strip()
        user = User.objects.filter(email__iexact=identifier).first()
        if user is None:
            user = User.objects.filter(phone=identifier).first()
        if user is None:
            raise serializers.ValidationError("No account was found for this email or phone number.")
        attrs[self.username_field] = user.email
        return super().validate(attrs)

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"] = user.email
        token["first_name"] = user.first_name
        token["last_name"] = user.last_name
        token["roles"] = list(
            user.user_roles.filter(role__is_active=True)
            .values_list("role__name", flat=True)
        )
        return token
