from rest_framework import serializers
from .models import Wishlist
from cars.serializers import CarListSerializer


class WishlistSerializer(serializers.ModelSerializer):
    car_details = CarListSerializer(source='car', read_only=True)

    class Meta:
        model = Wishlist
        fields = ('id', 'car', 'car_details', 'added_at')
        read_only_fields = ('id', 'added_at')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
