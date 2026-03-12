from rest_framework import serializers
from .models import Car, CarImage


class CarImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarImage
        fields = ('id', 'image', 'is_primary')


class CarListSerializer(serializers.ModelSerializer):
    primary_image = serializers.SerializerMethodField()
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Car
        fields = ('id', 'name', 'brand', 'model', 'year', 'fuel_type',
                  'transmission', 'seats', 'price_per_day', 'location',
                  'availability_status', 'primary_image', 'average_rating',
                  'review_count')

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img:
            request = self.context.get('request')
            return request.build_absolute_uri(img.image.url) if request else img.image.url
        return None


class CarDetailSerializer(serializers.ModelSerializer):
    images = CarImageSerializer(many=True, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Car
        fields = '__all__'


class CarCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Car
        fields = ('name', 'brand', 'model', 'year', 'fuel_type', 'transmission',
                  'seats', 'price_per_day', 'location', 'latitude', 'longitude',
                  'description', 'availability_status')
