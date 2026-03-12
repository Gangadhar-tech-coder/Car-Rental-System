import requests
import uuid
import sys

BASE_URL = 'http://localhost:8000/api'

# 1. Register a new user
print("--- 1. Registering new user ---")
email = f'tester_{uuid.uuid4().hex[:6]}@example.com'
res = requests.post(f'{BASE_URL}/auth/register/', json={
    'first_name': 'Test',
    'last_name': 'User',
    'username': email,
    'email': email,
    'phone': '1234567890',
    'password': 'StrongPassw0rd!123',
    'password2': 'StrongPassw0rd!123'
})

if res.status_code != 201:
    print(f"Failed to register: {res.text}")
    sys.exit(1)

data = res.json()
token = data['tokens']['access']
print(f"User created: {data['user']['email']}")
print(f"Initial Balance: {data['user']['wallet_balance']} Pts")

headers = {'Authorization': f'Bearer {token}'}

# 2. Find a car to book
print("\n--- 2. Finding a car ---")
cars_res = requests.get(f'{BASE_URL}/cars/')
cars = cars_res.json()['results']
car = cars[0]
print(f"Selected Car: {car['name']}")
print(f"Price per day: ₹{car['price_per_day']}")

# 3. Create a Booking
print("\n--- 3. Creating Booking ---")
from datetime import date, timedelta
pickup = date.today() + timedelta(days=500)
dropoff = pickup + timedelta(days=2) # 2 days rental

booking_res = requests.post(f'{BASE_URL}/bookings/', json={
    'car': car['id'],
    'pickup_date': str(pickup),
    'return_date': str(dropoff)
}, headers=headers)

if booking_res.status_code != 201:
    print(f"Failed to book: {booking_res.text}")
    sys.exit(1)

booking = booking_res.json()
print(f"Booking created (ID: {booking['id']})")
print(f"Total Price: ₹{booking.get('total_price')}")

# 4. Pay using Points
print("\n--- 4. Paying with Points ---")
pay_res = requests.post(f'{BASE_URL}/payments/create/', json={
    'booking': booking['id'],
    'payment_method': 'points'
}, headers=headers)

if pay_res.status_code != 201:
    print(f"Payment failed: {pay_res.text}")
    sys.exit(1)

print("Payment successful!")

# 5. Check Renter Balance
print("\n--- 5. Verifying Renter Balance ---")
profile_res = requests.get(f'{BASE_URL}/auth/profile/', headers=headers)
new_balance = profile_res.json()['wallet_balance']
print(f"Renter New Balance: {new_balance} Pts")
print(f"Points Deducted: {float(data['user']['wallet_balance']) - float(new_balance)}")

# 6. Check Owner Balance (Using Admin credentials since Admin owns all seeded cars)
print("\n--- 6. Verifying Owner Balance ---")
admin_res = requests.post(f'{BASE_URL}/auth/login/', json={
    'email': 'admin@driveease.com',
    'password': 'admin123'
})
if admin_res.status_code == 200:
    admin_token = admin_res.json()['access']
    admin_profile = requests.get(f'{BASE_URL}/auth/profile/', headers={'Authorization': f'Bearer {admin_token}'})
    print(f"Owner (admin@driveease.com) Balance: {admin_profile.json()['wallet_balance']} Pts")
else:
    print("Could not log in as admin to check owner balance.")
