# 🚘 Car Rental System

> A full-featured web application for car rental management — browse vehicles, book by date, manage bookings, and admin panel included.

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white)
![REST API](https://img.shields.io/badge/REST_API-FF6C37?style=for-the-badge&logo=postman&logoColor=white)

---

## 📌 Overview

**Car Rental System** is a complete web application that allows customers to browse available vehicles, check availability by date range, and complete bookings — while giving admins full control over fleet management, booking approvals, and user management.

---

## ✨ Features

### Customer
- 🚗 **Browse Cars** — Filter by type, price, availability
- 📅 **Date-based Booking** — Select pickup and return dates
- ✅ **Availability Check** — Real-time availability based on existing bookings
- 📋 **Booking History** — View past and upcoming bookings
- 🔐 **Account Management** — Register, login, update profile

### Admin
- 🛠️ **Fleet Management** — Add, edit, remove vehicles with specs and photos
- 📊 **Booking Dashboard** — View all bookings, filter by status or date
- 👤 **User Management** — View registered customers
- 💰 **Revenue Tracking** — Total earnings summary

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python, Django |
| Frontend | HTML, CSS, Bootstrap 5 |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Authentication | Django built-in auth |
| API | Django REST Framework |

---

## 🚀 Getting Started

### Prerequisites

```bash
Python 3.8+
pip
```

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Gangadhar-tech-coder/car-rental-system.git
cd car-rental-system

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Apply migrations
python manage.py makemigrations
python manage.py migrate

# 5. Create admin user
python manage.py createsuperuser

# 6. Load sample car data (optional)
python manage.py loaddata cars_sample.json

# 7. Start server
python manage.py runserver
```

Visit `http://127.0.0.1:8000`
Admin panel at `http://127.0.0.1:8000/admin`

---

## 📁 Project Structure

```
car-rental-system/
├── cars/                   # Car listings, availability logic
│   ├── models.py           # Car, CarCategory models
│   ├── views.py            # Browse, search, detail views
│   └── urls.py
├── bookings/               # Booking creation, history
│   ├── models.py           # Booking model
│   ├── views.py            # Book, cancel, history views
│   └── urls.py
├── users/                  # Customer auth, profiles
├── admin_panel/            # Custom admin dashboard
├── templates/              # HTML templates
├── static/                 # CSS, JS, images
├── media/                  # Car photos (uploaded)
├── manage.py
├── requirements.txt
└── README.md
```

---

## 🗄️ Core Models

```python
class Car(models.Model):
    name = models.CharField(max_length=100)
    category = models.ForeignKey(CarCategory, on_delete=models.CASCADE)
    price_per_day = models.DecimalField(max_digits=8, decimal_places=2)
    seats = models.IntegerField()
    fuel_type = models.CharField(max_length=20)   # Petrol/Diesel/Electric
    transmission = models.CharField(max_length=20) # Auto/Manual
    image = models.ImageField(upload_to='cars/')
    is_available = models.BooleanField(default=True)

class Booking(models.Model):
    customer = models.ForeignKey(User, on_delete=models.CASCADE)
    car = models.ForeignKey(Car, on_delete=models.CASCADE)
    pickup_date = models.DateField()
    return_date = models.DateField()
    total_cost = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, default='Pending')
```

---

## 🔄 Booking Flow

```
[Browse Cars] → [Select Car] → [Choose Dates]
                                      ↓
                          [Availability Check]
                                      ↓
                          [Confirm & Book]
                                      ↓
                    [Booking Confirmed → Email]
                                      ↓
                    [Return Car → Booking Closed]
```

---

