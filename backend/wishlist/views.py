from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Wishlist
from .serializers import WishlistSerializer


class WishlistListCreateView(generics.ListCreateAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.select_related('car').filter(user=self.request.user)


class WishlistDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)


class WishlistToggleView(generics.GenericAPIView):
    """Toggle a car in/out of wishlist."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, car_id):
        wishlist_item, created = Wishlist.objects.get_or_create(
            user=request.user, car_id=car_id
        )
        if not created:
            wishlist_item.delete()
            return Response({'status': 'removed'})
        return Response({'status': 'added'}, status=status.HTTP_201_CREATED)
