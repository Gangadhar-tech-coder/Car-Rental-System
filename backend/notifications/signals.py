from django.db.models.signals import post_save
from django.dispatch import receiver
from bookings.models import Booking
from payments.models import Payment
from .models import Notification


@receiver(post_save, sender=Booking)
def booking_notification(sender, instance, created, **kwargs):
    if created:
        Notification.objects.create(
            user=instance.user,
            message=f'Your booking #{instance.id} for {instance.car.name} has been created.',
            notification_type='general',
        )
    elif instance.booking_status == 'confirmed':
        Notification.objects.create(
            user=instance.user,
            message=f'Your booking #{instance.id} for {instance.car.name} has been confirmed!',
            notification_type='booking_confirmed',
        )
    elif instance.booking_status == 'cancelled':
        Notification.objects.create(
            user=instance.user,
            message=f'Your booking #{instance.id} for {instance.car.name} has been cancelled.',
            notification_type='booking_cancelled',
        )


@receiver(post_save, sender=Payment)
def payment_notification(sender, instance, created, **kwargs):
    if created and instance.payment_status == 'completed':
        Notification.objects.create(
            user=instance.booking.user,
            message=f'Payment of ₹{instance.amount} for booking #{instance.booking.id} was successful.',
            notification_type='payment_success',
        )
