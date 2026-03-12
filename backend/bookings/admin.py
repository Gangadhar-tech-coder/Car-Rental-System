from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'car', 'pickup_date', 'return_date',
                    'total_price', 'booking_status', 'payment_status')
    list_filter = ('booking_status', 'payment_status')
    search_fields = ('user__email', 'car__name')
