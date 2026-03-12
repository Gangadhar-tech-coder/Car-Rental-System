from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ('id', 'booking', 'payment_method', 'payment_status',
                  'transaction_id', 'amount', 'payment_date')
        read_only_fields = ('id', 'payment_status', 'transaction_id', 'amount', 'payment_date')


class PaymentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ('booking', 'payment_method')

    def validate_booking(self, value):
        if hasattr(value, 'payment') and value.payment.payment_status == 'completed':
            raise serializers.ValidationError('This booking is already paid.')
        if value.user != self.context['request'].user:
            raise serializers.ValidationError('You can only pay for your own bookings.')
        if value.booking_status == 'cancelled':
            raise serializers.ValidationError('Cannot pay for a cancelled booking.')
        if self.initial_data.get('payment_method') == 'points':
            user = self.context['request'].user
            if user.wallet_balance < value.total_price:
                raise serializers.ValidationError('Insufficient points balance.')
        return value

    def create(self, validated_data):
        booking = validated_data['booking']
        payment_method = validated_data['payment_method']
        
        if payment_method == 'points':
            user = self.context['request'].user
            # Deduct points from user
            user.wallet_balance -= booking.total_price
            user.save()
            
            # Add points to car owner (if car has an owner)
            owner = booking.car.owner
            if owner:
                owner.wallet_balance += booking.total_price
                owner.save()

        payment = Payment.objects.create(
            booking=booking,
            payment_method=payment_method,
            amount=booking.total_price,
            payment_status='completed',  # Simulated success
        )
        booking.payment_status = 'paid'
        booking.booking_status = 'confirmed'
        booking.save()
        return payment

    def to_representation(self, instance):
        from .serializers import PaymentSerializer
        return PaymentSerializer(instance).data
