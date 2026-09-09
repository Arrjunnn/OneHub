from rest_framework.routers import DefaultRouter
from .views import (BookingViewSet, OrderViewSet, ReviewViewSet, ServiceCategoryViewSet,
                    ServiceViewSet, UserActionViewSet)

router = DefaultRouter()
router.register("categories", ServiceCategoryViewSet, basename="category")
router.register("services", ServiceViewSet, basename="service")
router.register("bookings", BookingViewSet, basename="booking")
router.register("orders", OrderViewSet, basename="order")
router.register("actions", UserActionViewSet, basename="action")
router.register("reviews", ReviewViewSet, basename="review")
urlpatterns = router.urls
