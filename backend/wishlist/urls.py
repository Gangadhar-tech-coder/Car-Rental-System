from django.urls import path
from . import views

urlpatterns = [
    path('', views.WishlistListCreateView.as_view(), name='wishlist_list'),
    path('<int:pk>/', views.WishlistDeleteView.as_view(), name='wishlist_delete'),
    path('toggle/<int:car_id>/', views.WishlistToggleView.as_view(), name='wishlist_toggle'),
]
