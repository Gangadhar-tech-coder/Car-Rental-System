"""
Seed the database with an admin user and 25 test cars (5 per brand).
Usage:  python manage.py seed_cars
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from cars.models import Car, CarImage
from django.core.files import File
import urllib.request
import tempfile
import ssl

User = get_user_model()

CARS = [
    # ── Toyota (5) ──
    {"name": "Toyota Camry 2024",   "brand": "Toyota",   "model": "Camry",       "year": 2024, "fuel_type": "petrol",   "transmission": "automatic", "seats": 5, "price_per_day": 3500, "location": "Hyderabad",  "latitude": 17.385,  "longitude": 78.4867, "description": "Refined sedan with a smooth ride, premium interior, and excellent fuel economy. Perfect for city and highway driving."},
    {"name": "Toyota Fortuner 4x4", "brand": "Toyota",   "model": "Fortuner",    "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 7, "price_per_day": 6500, "location": "Hyderabad",  "latitude": 17.440,  "longitude": 78.498,  "description": "Powerful SUV built for adventure. Dominate any terrain with 4WD capability and a commanding road presence."},
    {"name": "Toyota Innova Crysta","brand": "Toyota",   "model": "Innova Crysta","year": 2023, "fuel_type": "diesel",  "transmission": "manual",    "seats": 7, "price_per_day": 4500, "location": "Bangalore",  "latitude": 12.9716, "longitude": 77.5946, "description": "India's most trusted MPV. Spacious, comfortable, and perfect for family road trips."},
    {"name": "Toyota Glanza",       "brand": "Toyota",   "model": "Glanza",      "year": 2024, "fuel_type": "petrol",   "transmission": "manual",    "seats": 5, "price_per_day": 2000, "location": "Mumbai",     "latitude": 19.076,  "longitude": 72.8777, "description": "Sporty hatchback with great mileage and peppy performance. Ideal for urban commutes."},
    {"name": "Toyota Hilux",        "brand": "Toyota",   "model": "Hilux",       "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 5, "price_per_day": 5500, "location": "Delhi",      "latitude": 28.6139, "longitude": 77.209,  "description": "Legendary pickup truck. Rugged, reliable, and ready for anything you throw at it."},

    # ── Hyundai (5) ──
    {"name": "Hyundai Creta SX",    "brand": "Hyundai",  "model": "Creta",       "year": 2024, "fuel_type": "petrol",   "transmission": "automatic", "seats": 5, "price_per_day": 4000, "location": "Hyderabad",  "latitude": 17.395,  "longitude": 78.47,   "description": "India's best-selling SUV. Feature-packed with ADAS, panoramic sunroof, and connected car tech."},
    {"name": "Hyundai Verna Turbo", "brand": "Hyundai",  "model": "Verna",       "year": 2024, "fuel_type": "petrol",   "transmission": "automatic", "seats": 5, "price_per_day": 3200, "location": "Chennai",    "latitude": 13.0827, "longitude": 80.2707, "description": "Turbocharged sedan with sporty dynamics, ventilated seats, and a premium Bose sound system."},
    {"name": "Hyundai Tucson AWD",  "brand": "Hyundai",  "model": "Tucson",      "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 5, "price_per_day": 5500, "location": "Bangalore",  "latitude": 12.975,  "longitude": 77.60,   "description": "Bold, futuristic design with parametric LED grille. All-wheel drive for all-weather confidence."},
    {"name": "Hyundai i20 N Line", "brand": "Hyundai",  "model": "i20 N Line",  "year": 2024, "fuel_type": "petrol",   "transmission": "manual",    "seats": 5, "price_per_day": 2500, "location": "Pune",       "latitude": 18.5204, "longitude": 73.8567, "description": "Hot hatchback with sporty red accents, dual-clutch transmission, and a thrilling driving experience."},
    {"name": "Hyundai Alcazar",     "brand": "Hyundai",  "model": "Alcazar",     "year": 2023, "fuel_type": "diesel",   "transmission": "automatic", "seats": 7, "price_per_day": 4800, "location": "Mumbai",     "latitude": 19.08,   "longitude": 72.88,   "description": "Premium 6/7-seater SUV with captain seats, a 10.25\" touchscreen, and wireless charging."},

    # ── Mahindra (5) ──
    {"name": "Mahindra Thar 4x4",   "brand": "Mahindra", "model": "Thar",        "year": 2024, "fuel_type": "diesel",   "transmission": "manual",    "seats": 4, "price_per_day": 5000, "location": "Jaipur",     "latitude": 26.9124, "longitude": 75.7873, "description": "Iconic off-roader reborn. Convertible top, 4x4, and unstoppable off-road capability."},
    {"name": "Mahindra XUV700 AX7", "brand": "Mahindra", "model": "XUV700",      "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 7, "price_per_day": 5200, "location": "Hyderabad",  "latitude": 17.41,   "longitude": 78.45,   "description": "Tech-loaded flagship SUV with ADAS, largest-in-class sunroof, and segment-first features."},
    {"name": "Mahindra Scorpio-N",  "brand": "Mahindra", "model": "Scorpio-N",   "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 7, "price_per_day": 4200, "location": "Delhi",      "latitude": 28.62,   "longitude": 77.22,   "description": "Big, bold, and powerful. The all-new Scorpio with modern design and 4XPLOR terrain modes."},
    {"name": "Mahindra XUV400 EV",  "brand": "Mahindra", "model": "XUV400",      "year": 2024, "fuel_type": "electric", "transmission": "automatic", "seats": 5, "price_per_day": 3800, "location": "Bangalore",  "latitude": 12.98,   "longitude": 77.58,   "description": "All-electric SUV with 456km range. Zippy performance, zero emissions, and connected EV features."},
    {"name": "Mahindra Bolero Neo",  "brand": "Mahindra", "model": "Bolero Neo",  "year": 2023, "fuel_type": "diesel",   "transmission": "manual",    "seats": 7, "price_per_day": 2800, "location": "Pune",       "latitude": 18.53,   "longitude": 73.85,   "description": "Tough and dependable SUV for every road condition. Great ground clearance and body-on-frame build."},

    # ── BMW (5) ──
    {"name": "BMW 3 Series Gran Limo","brand": "BMW",    "model": "3 Series",    "year": 2024, "fuel_type": "petrol",   "transmission": "automatic", "seats": 5, "price_per_day": 9500, "location": "Mumbai",     "latitude": 19.07,   "longitude": 72.87,   "description": "The ultimate driving machine. Extended wheelbase, luxurious cabin, and trademark BMW driving dynamics."},
    {"name": "BMW X5 xDrive",       "brand": "BMW",      "model": "X5",          "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 5, "price_per_day": 15000,"location": "Delhi",      "latitude": 28.615,  "longitude": 77.215,  "description": "Luxury performance SUV. Twin-turbo power, air suspension, and a hand-crafted interior."},
    {"name": "BMW iX1 eDrive",      "brand": "BMW",      "model": "iX1",         "year": 2024, "fuel_type": "electric", "transmission": "automatic", "seats": 5, "price_per_day": 12000,"location": "Bangalore",  "latitude": 12.97,   "longitude": 77.61,   "description": "All-electric compact SAV with 440km range. Premium luxury meets sustainable mobility."},
    {"name": "BMW 5 Series",        "brand": "BMW",      "model": "5 Series",    "year": 2024, "fuel_type": "petrol",   "transmission": "automatic", "seats": 5, "price_per_day": 12500,"location": "Hyderabad",  "latitude": 17.43,   "longitude": 78.50,   "description": "Executive sedan with curved display, Level 2+ driving assist, and theatre-screen rear entertainment."},
    {"name": "BMW X1 sDrive",       "brand": "BMW",      "model": "X1",          "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 5, "price_per_day": 7500, "location": "Chennai",    "latitude": 13.08,   "longitude": 80.27,   "description": "Compact luxury SUV. Agile handling, spacious boot, and the latest BMW iDrive infotainment."},

    # ── Tata (5) ──
    {"name": "Tata Nexon EV Max",   "brand": "Tata",     "model": "Nexon EV",    "year": 2024, "fuel_type": "electric", "transmission": "automatic", "seats": 5, "price_per_day": 3500, "location": "Hyderabad",  "latitude": 17.38,   "longitude": 78.49,   "description": "India's best-selling EV. 437km range, fast charging, and a connected car ecosystem."},
    {"name": "Tata Harrier",        "brand": "Tata",     "model": "Harrier",     "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 5, "price_per_day": 4500, "location": "Mumbai",     "latitude": 19.075,  "longitude": 72.877,  "description": "Stunning SUV built on Land Rover-derived OMEGARC platform. Panoramic sunroof and JBL audio."},
    {"name": "Tata Safari Adventure","brand": "Tata",    "model": "Safari",      "year": 2024, "fuel_type": "diesel",   "transmission": "automatic", "seats": 7, "price_per_day": 5000, "location": "Delhi",      "latitude": 28.61,   "longitude": 77.21,   "description": "Reclaim your life. Premium 6/7-seater SUV with terrain response modes and captain seats."},
    {"name": "Tata Punch EV",       "brand": "Tata",     "model": "Punch EV",    "year": 2024, "fuel_type": "electric", "transmission": "automatic", "seats": 5, "price_per_day": 2200, "location": "Bangalore",  "latitude": 12.96,   "longitude": 77.59,   "description": "Micro-SUV gone electric. Fun to drive, easy to park, and perfect for city adventures."},
    {"name": "Tata Altroz Racer",   "brand": "Tata",     "model": "Altroz",      "year": 2024, "fuel_type": "petrol",   "transmission": "manual",    "seats": 5, "price_per_day": 2000, "location": "Pune",       "latitude": 18.52,   "longitude": 73.86,   "description": "Turbocharged premium hatch with a 5-star GNCAP safety rating. Bold design meets thrilling performance."},
]


class Command(BaseCommand):
    help = "Create admin user + seed 25 cars (5 per brand: Toyota, Hyundai, Mahindra, BMW, Tata)"

    def handle(self, *args, **options):
        # ── Ensure admin superuser exists ──
        admin_email = "admin@driveease.com"
        admin_user = User.objects.filter(email=admin_email).first()
        if admin_user:
            # Make sure they are staff/superuser
            if not admin_user.is_superuser:
                admin_user.is_staff = True
                admin_user.is_superuser = True
                admin_user.role = "admin"
                admin_user.save()
                self.stdout.write(self.style.SUCCESS(f"✓ Upgraded existing user to superuser: {admin_email}"))
            else:
                self.stdout.write(f"  Admin user already exists: {admin_email}")
        else:
            # Pick a unique username
            username = "admin"
            if User.objects.filter(username=username).exists():
                username = "driveease_admin"
            User.objects.create_superuser(
                username=username,
                email=admin_email,
                password="admin123",
                first_name="Admin",
                last_name="User",
                role="admin",
            )
            self.stdout.write(self.style.SUCCESS(f"✓ Created superuser: {admin_email} / admin123"))

        # ── Get the active admin user object ──
        admin_user = User.objects.get(email=admin_email)

        # ── Seed cars & images ──
        created = 0
        images_downloaded = 0
        
        # Bypass SSL verification for legacy urllib
        ssl._create_default_https_context = ssl._create_unverified_context
        
        for idx, car_data in enumerate(CARS):
            # assign owner
            car_defaults = {**car_data, "owner": admin_user}
            
            car, was_created = Car.objects.get_or_create(
                name=car_data["name"],
                defaults=car_defaults,
            )
            
            # If not created, ensure owner is set
            if not was_created and not car.owner:
                car.owner = admin_user
                car.save()

            if was_created:
                created += 1

            # Download and attach a realistic car image if none exists
            if not car.images.exists():
                try:
                    self.stdout.write(f"  Downloading image for {car.name}...")
                    # Get a random high-quality car image from Unsplash
                    search_term = urllib.parse.quote(f"{car.brand} {car.model} car")
                    img_url = f"https://source.unsplash.com/800x600/?{search_term}"
                    
                    # Ensure we have a unique caching string in the query to avoid duplicate images from Unsplash
                    img_url = f"https://loremflickr.com/800/600/{car.brand}_{car.model}_car"
                    
                    result = urllib.request.urlretrieve(img_url)
                    with open(result[0], 'rb') as f:
                        django_file = File(f, name=f"{car.brand.lower()}_{car.model.lower().replace(' ', '_')}_{idx}.jpg")
                        CarImage.objects.create(car=car, image=django_file, is_primary=True)
                    images_downloaded += 1
                except Exception as e:
                    self.stdout.write(self.style.WARNING(f"    Failed to download image for {car.name}: {e}"))

        self.stdout.write(self.style.SUCCESS(f"✓ Seeded {created} new cars ({len(CARS) - created} already existed)"))
        self.stdout.write(self.style.SUCCESS(f"✓ Downloaded {images_downloaded} new car images"))
        self.stdout.write(self.style.SUCCESS(f"  Total cars in DB: {Car.objects.count()}"))
