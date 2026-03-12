from django.contrib import admin
from .models import Car, CarImage


class CarImageInline(admin.TabularInline):
    model = CarImage
    extra = 1


@admin.register(Car)
class CarAdmin(admin.ModelAdmin):
    list_display = ('name', 'brand', 'model', 'year', 'price_per_day', 'location', 'availability_status')
    list_filter = ('fuel_type', 'transmission', 'availability_status', 'brand')
    search_fields = ('name', 'brand', 'model', 'location')
    inlines = [CarImageInline]
