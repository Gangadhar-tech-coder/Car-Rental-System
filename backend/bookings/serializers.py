from rest_framework import serializers
from .models import Booking
from cars.serializers import CarListSerializer


class BookingSerializer(serializers.ModelSerializer):
    car_details = CarListSerializer(source='car', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Booking
        fields = ('id', 'user', 'user_email', 'car', 'car_details',
                  'pickup_date', 'return_date', 'total_price',
                  'booking_status', 'payment_status', 'created_at')
        read_only_fields = ('id', 'user', 'total_price', 'booking_status',
                            'payment_status', 'created_at')


class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ('id', 'car', 'pickup_date', 'return_date', 'total_price')
        read_only_fields = ('id', 'total_price')

    def validate(self, attrs):
        if attrs['pickup_date'] >= attrs['return_date']:
            raise serializers.ValidationError('Return date must be after pickup date.')
        if Booking.has_overlap(attrs['car'].id, attrs['pickup_date'], attrs['return_date']):
            raise serializers.ValidationError('Car is not available for the selected dates.')
        if not attrs['car'].availability_status:
            raise serializers.ValidationError('This car is currently unavailable.')
        return attrs

    def create(self, validated_data):
        days = (validated_data['return_date'] - validated_data['pickup_date']).days
        validated_data['total_price'] = validated_data['car'].price_per_day * days
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
