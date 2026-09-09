from django.core.management.base import BaseCommand

from apps.marketplace.models import Service, ServiceCategory


DEMO_SERVICES = {
    "food": ("Food & dining", "Meals, restaurants and groceries delivered to you.", [
        "Spice Route Kitchen", "Green Bowl Cafe", "The Breakfast Club",
        "Urban Tadka", "Momo Street", "Pasta Pantry", "Fresh Basket Groceries",
        "Sushi House", "The Curry Leaf", "Bean & Brew",
    ]),
    "shopping": ("Shopping", "Clothing, gadgets, cycles and daily essentials.", [
        "Everyday Essentials", "Urban Threads", "Gadget Grove", "Cycle Works",
        "Glow Grooming", "Home Studio", "Phone Planet", "The Sneaker Room",
        "Daily Needs Market", "Little Things",
    ]),
    "travel": ("Travel & stays", "Plan trips, hotels, rides and experiences.", [
        "City cab pickup", "Sunrise Hotel", "Mountain Escape", "Coastal Weekend",
        "Airport transfer", "Heritage Walk", "Lakeside Resort", "Travel insurance",
        "Weekend bus tickets", "Local guide",
    ]),
    "health": ("Doctor care", "Find trusted doctors and book appointments.", [
        "Dr. Aisha Khan", "Dr. Rohan Mehta", "Dr. Sara Joseph", "Dr. Neel Shah",
        "Dr. Kavya Rao", "CarePlus Clinic", "Wellness Lab", "Mindful Therapy",
        "Vision First", "24/7 Urgent Care",
    ]),
    "bookings": ("Bookings", "Events, movies and the places you love.", [
        "The Grand Cinema", "City Music Festival", "The Garden Restaurant",
        "Riverside Hotel", "Comedy Night Live", "Art House Gallery",
        "Weekend Theatre", "Rooftop Dinner", "Community Sports Day",
        "Escape Room Central",
    ]),
    "mobility": ("On the move", "Mechanics and emergency fuel when you need it.", [
        "QuickFix Mechanics", "Emergency fuel delivery", "AutoCare Garage",
        "Roadside battery help", "Wheel Works", "Bike Doctor", "Express Tyres",
        "CityTow 24/7", "EV charge assist", "MotorCare Service",
    ]),
}


class Command(BaseCommand):
    help = "Seed the OneHub service catalog with demo data."

    def handle(self, *args, **options):
        for slug, (name, description, service_names) in DEMO_SERVICES.items():
            category, _ = ServiceCategory.objects.update_or_create(
                slug=slug,
                defaults={"name": name, "description": description, "is_active": True},
            )
            for title in service_names:
                Service.objects.get_or_create(
                    category=category,
                    title=title,
                    defaults={"description": description, "price": 0},
                )
        self.stdout.write(self.style.SUCCESS("Seeded the OneHub service catalog."))
