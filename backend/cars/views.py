from rest_framework import viewsets, permissions, status, filters
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters.rest_framework import DjangoFilterBackend
from django_filters import rest_framework as django_filters
from .models import Car, CarImage
from .serializers import (
    CarListSerializer, CarDetailSerializer,
    CarCreateUpdateSerializer, CarImageSerializer
)


class CarFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price_per_day', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price_per_day', lookup_expr='lte')
    fuel_type = django_filters.CharFilter(field_name='fuel_type')
    transmission = django_filters.CharFilter(field_name='transmission')
    seats = django_filters.NumberFilter(field_name='seats', lookup_expr='gte')
    location = django_filters.CharFilter(field_name='location', lookup_expr='icontains')
    brand = django_filters.CharFilter(field_name='brand', lookup_expr='icontains')
    available = django_filters.BooleanFilter(field_name='availability_status')

    class Meta:
        model = Car
        fields = ['fuel_type', 'transmission', 'seats', 'location', 'brand']


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class CarViewSet(viewsets.ModelViewSet):
    queryset = Car.objects.prefetch_related('images').all()
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = CarFilter
    search_fields = ['name', 'brand', 'model', 'location', 'description']
    ordering_fields = ['price_per_day', 'year', 'created_at']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return CarListSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return CarCreateUpdateSerializer
        return CarDetailSerializer

    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser],
            permission_classes=[permissions.IsAdminUser])
    def upload_images(self, request, pk=None):
        car = self.get_object()
        images = request.FILES.getlist('images')
        if not images:
            return Response({'detail': 'No images provided.'}, status=status.HTTP_400_BAD_REQUEST)
        created = []
        for img in images:
            car_img = CarImage.objects.create(car=car, image=img)
            created.append(CarImageSerializer(car_img, context={'request': request}).data)
        return Response(created, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'], permission_classes=[permissions.IsAdminUser],
            url_path='delete-image/(?P<image_id>[^/.]+)')
    def delete_image(self, request, pk=None, image_id=None):
        car = self.get_object()
        try:
            img = car.images.get(id=image_id)
            img.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except CarImage.DoesNotExist:
            return Response({'detail': 'Image not found.'}, status=status.HTTP_404_NOT_FOUND)
