from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.contrib.auth import get_user_model
from django.db.models import Sum, Count
from django.db.models.functions import TruncMonth
from cars.models import Car
from bookings.models import Booking
from payments.models import Payment

User = get_user_model()


class AdminAnalyticsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        total_users = User.objects.count()
        total_cars = Car.objects.count()
        total_bookings = Booking.objects.count()
        total_revenue = Payment.objects.filter(
            payment_status='completed'
        ).aggregate(total=Sum('amount'))['total'] or 0

        # Monthly bookings for chart
        monthly_bookings = (
            Booking.objects.annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
        )

        # Monthly revenue for chart
        monthly_revenue = (
            Payment.objects.filter(payment_status='completed')
            .annotate(month=TruncMonth('payment_date'))
            .values('month')
            .annotate(total=Sum('amount'))
            .order_by('month')
        )

        # Booking status breakdown
        status_breakdown = (
            Booking.objects.values('booking_status')
            .annotate(count=Count('id'))
        )

        return Response({
            'total_users': total_users,
            'total_cars': total_cars,
            'total_bookings': total_bookings,
            'total_revenue': float(total_revenue),
            'monthly_bookings': [
                {'month': item['month'].strftime('%Y-%m'), 'count': item['count']}
                for item in monthly_bookings
            ],
            'monthly_revenue': [
                {'month': item['month'].strftime('%Y-%m'), 'total': float(item['total'])}
                for item in monthly_revenue
            ],
            'status_breakdown': list(status_breakdown),
        })
