"""
Management command to seed the database with sample data.
Run: python manage.py seed_data
"""
import random
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from cars.models import Car
from bookings.models import Booking
from reviews.models import Review
from datetime import date, timedelta

User = get_user_model()

SAMPLE_CARS = [
    {
        'name': 'Swift Dzire', 'brand': 'Maruti Suzuki', 'model': 'Dzire', 'year': 2023,
        'fuel_type': 'petrol', 'transmission': 'manual', 'seats': 5,
        'price_per_day': 1500, 'location': 'Mumbai',
        'latitude': 19.076, 'longitude': 72.8777,
        'description': 'Compact sedan, perfect for city drives. Excellent fuel efficiency and comfortable for long rides.',
    },
    {
        'name': 'Hyundai Creta', 'brand': 'Hyundai', 'model': 'Creta', 'year': 2024,
        'fuel_type': 'diesel', 'transmission': 'automatic', 'seats': 5,
        'price_per_day': 3000, 'location': 'Delhi',
        'latitude': 28.6139, 'longitude': 77.209,
        'description': 'Premium SUV with advanced features. Sunroof, ventilated seats, and panoramic display.',
    },
    {
        'name': 'Toyota Innova Crysta', 'brand': 'Toyota', 'model': 'Innova Crysta', 'year': 2023,
        'fuel_type': 'diesel', 'transmission': 'manual', 'seats': 7,
        'price_per_day': 3500, 'location': 'Bangalore',
        'latitude': 12.9716, 'longitude': 77.5946,
        'description': 'Spacious MPV ideal for family trips. Premium interiors and unmatched comfort.',
    },
    {
        'name': 'Tata Nexon EV', 'brand': 'Tata', 'model': 'Nexon EV', 'year': 2024,
        'fuel_type': 'electric', 'transmission': 'automatic', 'seats': 5,
        'price_per_day': 2500, 'location': 'Pune',
        'latitude': 18.5204, 'longitude': 73.8567,
        'description': 'Electric SUV with 312km range. Zero emissions and thrilling performance.',
    },
    {
        'name': 'Honda City', 'brand': 'Honda', 'model': 'City', 'year': 2023,
        'fuel_type': 'petrol', 'transmission': 'automatic', 'seats': 5,
        'price_per_day': 2000, 'location': 'Chennai',
        'latitude': 13.0827, 'longitude': 80.2707,
        'description': 'Premium sedan with class-leading features. ADAS suite and luxurious cabin.',
    },
    {
        'name': 'Mahindra Thar', 'brand': 'Mahindra', 'model': 'Thar', 'year': 2024,
        'fuel_type': 'diesel', 'transmission': 'manual', 'seats': 4,
        'price_per_day': 4000, 'location': 'Jaipur',
        'latitude': 26.9124, 'longitude': 75.7873,
        'description': 'Rugged off-roader for adventure seekers. 4x4 capability and convertible top.',
    },
    {
        'name': 'Kia Seltos', 'brand': 'Kia', 'model': 'Seltos', 'year': 2024,
        'fuel_type': 'petrol', 'transmission': 'automatic', 'seats': 5,
        'price_per_day': 2800, 'location': 'Hyderabad',
        'latitude': 17.385, 'longitude': 78.4867,
        'description': 'Feature-loaded compact SUV with a bold design. Connected car technology and BOSE audio.',
    },
    {
        'name': 'MG Hector', 'brand': 'MG', 'model': 'Hector', 'year': 2023,
        'fuel_type': 'hybrid', 'transmission': 'manual', 'seats': 5,
        'price_per_day': 2700, 'location': 'Kolkata',
        'latitude': 22.5726, 'longitude': 88.3639,
        'description': 'Internet-connected SUV with a 14-inch infotainment screen. Mild hybrid technology.',
    },
    {
        'name': 'BMW 3 Series', 'brand': 'BMW', 'model': '320d', 'year': 2023,
        'fuel_type': 'diesel', 'transmission': 'automatic', 'seats': 5,
        'price_per_day': 8000, 'location': 'Mumbai',
        'latitude': 19.076, 'longitude': 72.8777,
        'description': 'Luxury sports sedan. The ultimate driving machine with premium leather interiors.',
    },
    {
        'name': 'Mercedes GLA', 'brand': 'Mercedes-Benz', 'model': 'GLA 200', 'year': 2024,
        'fuel_type': 'petrol', 'transmission': 'automatic', 'seats': 5,
        'price_per_day': 9000, 'location': 'Delhi',
        'latitude': 28.6139, 'longitude': 77.209,
        'description': 'Compact luxury SUV with MBUX infotainment. Ambient lighting and panoramic sunroof.',
    },
    {
        'name': 'Maruti Suzuki Baleno', 'brand': 'Maruti Suzuki', 'model': 'Baleno', 'year': 2024,
        'fuel_type': 'petrol', 'transmission': 'manual', 'seats': 5,
        'price_per_day': 1200, 'location': 'Bangalore',
        'latitude': 12.9716, 'longitude': 77.5946,
        'description': 'Premium hatchback with a spacious cabin. Smart Hybrid technology for better mileage.',
    },
    {
        'name': 'Fortuner Legender', 'brand': 'Toyota', 'model': 'Fortuner Legender', 'year': 2024,
        'fuel_type': 'diesel', 'transmission': 'automatic', 'seats': 7,
        'price_per_day': 6000, 'location': 'Goa',
        'latitude': 15.2993, 'longitude': 74.124,
        'description': 'Premium full-size SUV with commanding road presence. Perfect for road trips.',
    },
]

COMMENTS = [
    'Great car! Very comfortable for long drives.',
    'Excellent condition and well maintained.',
    'Good value for money. Would rent again!',
    'Smooth driving experience, loved it.',
    'Decent car but could be cleaner.',
    'Amazing car with all the features.',
    'Perfect for our family trip!',
    'The car was in pristine condition.',
]


class Command(BaseCommand):
    help = 'Seed database with sample data'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # Create admin user
        admin, created = User.objects.get_or_create(
            email='admin@carrental.com',
            defaults={
                'username': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'role': 'admin',
                'first_name': 'Admin',
                'last_name': 'User',
            }
        )
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write(self.style.SUCCESS('Admin user created (admin@carrental.com / admin123)'))

        # Create test customer
        customer, created = User.objects.get_or_create(
            email='customer@test.com',
            defaults={
                'username': 'customer1',
                'role': 'customer',
                'first_name': 'John',
                'last_name': 'Doe',
                'phone': '+91 9876543210',
            }
        )
        if created:
            customer.set_password('customer123')
            customer.save()
            self.stdout.write(self.style.SUCCESS('Customer user created (customer@test.com / customer123)'))

        # Create cars
        cars = []
        for car_data in SAMPLE_CARS:
            car, created = Car.objects.get_or_create(
                name=car_data['name'],
                defaults=car_data,
            )
            cars.append(car)
            if created:
                self.stdout.write(f'  Created car: {car.name}')

        # Create sample bookings
        if not Booking.objects.exists():
            today = date.today()
            for i in range(5):
                car = random.choice(cars)
                pickup = today + timedelta(days=random.randint(1, 30))
                return_d = pickup + timedelta(days=random.randint(1, 7))
                days = (return_d - pickup).days
                Booking.objects.create(
                    user=customer,
                    car=car,
                    pickup_date=pickup,
                    return_date=return_d,
                    total_price=car.price_per_day * days,
                    booking_status=random.choice(['pending', 'confirmed', 'completed']),
                    payment_status=random.choice(['unpaid', 'paid']),
                )
            self.stdout.write(self.style.SUCCESS('Sample bookings created'))

        # Create sample reviews
        if not Review.objects.exists():
            for car in random.sample(cars, min(8, len(cars))):
                Review.objects.create(
                    user=customer,
                    car=car,
                    rating=random.randint(3, 5),
                    comment=random.choice(COMMENTS),
                )
            self.stdout.write(self.style.SUCCESS('Sample reviews created'))

        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))
