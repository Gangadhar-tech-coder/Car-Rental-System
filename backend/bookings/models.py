from django.db import models
from django.conf import settings


class Booking(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    )
    PAYMENT_STATUS_CHOICES = (
        ('unpaid', 'Unpaid'),
        ('paid', 'Paid'),
        ('refunded', 'Refunded'),
    )
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookings')
    car = models.ForeignKey('cars.Car', on_delete=models.CASCADE, related_name='bookings')
    pickup_date = models.DateField()
    return_date = models.DateField()
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    booking_status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    payment_status = models.CharField(max_length=15, choices=PAYMENT_STATUS_CHOICES, default='unpaid')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Booking #{self.id} - {self.user.email} - {self.car.name}"

    @staticmethod
    def has_overlap(car_id, pickup_date, return_date, exclude_id=None):
        """Check if dates overlap with any existing confirmed/pending booking."""
        qs = Booking.objects.filter(
            car_id=car_id,
            booking_status__in=['pending', 'confirmed'],
            pickup_date__lt=return_date,
            return_date__gt=pickup_date,
        )
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        return qs.exists()
