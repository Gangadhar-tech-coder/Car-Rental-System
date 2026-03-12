import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FaGasPump, FaCog, FaUsers, FaCheckCircle } from 'react-icons/fa';
import { FiArrowLeft, FiCreditCard } from 'react-icons/fi';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const PAYMENT_METHODS = [
    { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
    { id: 'upi', label: 'UPI', icon: '📱' },
    { id: 'wallet', label: 'Wallet', icon: '👛' },
    { id: 'points', label: 'Pay with Points', icon: '🪙' },
];

export default function BookingPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, fetchProfile } = useAuth(); // getting user to check wallet balance
    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(null);
    const [pickupDate, setPickupDate] = useState(null);
    const [returnDate, setReturnDate] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('card');

    useEffect(() => {
        api.get(`/cars/${id}/`).then((res) => setCar(res.data)).catch(() => toast.error('Failed to load car')).finally(() => setLoading(false));
    }, [id]);

    const days = pickupDate && returnDate ? Math.max(1, Math.ceil((returnDate - pickupDate) / (1000 * 60 * 60 * 24))) : 0;
    const totalPrice = car ? days * Number(car.price_per_day) : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!pickupDate || !returnDate) return toast.error('Please select dates');
        if (pickupDate >= returnDate) return toast.error('Return date must be after pickup');
        setSubmitting(true);
        try {
            const fmt = (d) => d.toISOString().split('T')[0];
            const bookingRes = await api.post('/bookings/', {
                car: Number(id),
                pickup_date: fmt(pickupDate),
                return_date: fmt(returnDate),
            });
            const paymentRes = await api.post('/payments/create/', {
                booking: bookingRes.data.id,
                payment_method: paymentMethod,
            });
            setSuccess({ booking: bookingRes.data, payment: paymentRes.data });
            fetchProfile(); // refresh wallet balance
            toast.success('Booking confirmed!');
        } catch (err) {
            const data = err.response?.data;
            const msg = typeof data === 'string' ? data :
                Array.isArray(data) ? data[0] :
                    data ? Object.values(data).flat()[0] : 'Booking failed';
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="animate-pulse space-y-6">
                    <div className="h-6 bg-surface-200 rounded w-32" />
                    <div className="h-48 bg-surface-200 rounded-2xl" />
                    <div className="h-64 bg-surface-200 rounded-2xl" />
                </div>
            </div>
        );
    }

    if (!car) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-16 text-center">
                <h2 className="text-xl font-semibold text-surface-900 mb-2">Car not found</h2>
                <p className="text-surface-500 mb-6">The car you are looking for might have been removed or unavailable.</p>
                <Link to="/cars" className="text-brand-600 font-medium hover:underline">
                    Browse other cars
                </Link>
            </div>
        );
    }

    // Success Screen
    if (success) {
        return (
            <div className="max-w-lg mx-auto px-4 py-20 text-center animate-fade-in-up">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                    <FaCheckCircle className="text-green-500 text-4xl" />
                </div>
                <h1 className="text-2xl font-bold text-surface-900 mb-2">Booking Confirmed!</h1>
                <p className="text-surface-500 mb-8">
                    Your booking #{success.booking.id} for {car.name} has been confirmed.
                    Transaction ID: <span className="font-mono text-surface-700">{success.payment.transaction_id?.slice(0, 8)}...</span>
                </p>
                <div className="bg-white rounded-xl border border-surface-100 p-5 mb-8 text-left space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-surface-500">Pickup</span>
                        <span className="font-medium">{success.booking.pickup_date}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-surface-500">Return</span>
                        <span className="font-medium">{success.booking.return_date}</span>
                    </div>
                    <hr className="border-surface-100" />
                    <div className="flex justify-between text-sm">
                        <p className="text-surface-500">Payment Method:</p>
                        <p className="text-surface-700 font-medium capitalize">
                            {paymentMethod === 'points' ? 'Points Wallet' : paymentMethod.replace('-', ' ')}
                        </p>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-surface-500">Total Paid</span>
                        <span className="font-bold text-brand-600">
                            {paymentMethod === 'points' ? (
                                <>
                                    <span className="line-through text-surface-400 mr-1">₹{Number(success.booking.total_price).toLocaleString()}</span>
                                    <span className="text-brand-600">-{Number(success.booking.total_price).toLocaleString()} Points</span>
                                </>
                            ) : (
                                `₹${Number(success.booking.total_price).toLocaleString()}`
                            )}
                        </span>
                    </div>
                </div>


                <div className="flex gap-3 justify-center">
                    <Link to="/dashboard" className="px-6 py-2.5 gradient-brand text-white font-semibold rounded-lg shadow">
                        My Bookings
                    </Link>
                    <Link to="/cars" className="px-6 py-2.5 border border-surface-200 text-surface-700 font-semibold rounded-lg hover:bg-surface-50">
                        Browse More
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-surface-500 hover:text-brand-600 mb-6 transition-colors">
                <FiArrowLeft /> Back
            </button>

            <h1 className="text-2xl font-bold text-surface-900 mb-8">Book Your Ride</h1>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Form */}
                <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">
                    {/* Car Summary */}
                    <div className="flex gap-4 p-4 bg-white rounded-2xl border border-surface-100">
                        <img
                            src={car.images?.[0]?.image || '/placeholder-car.svg'}
                            alt={car.name}
                            className="w-28 h-20 rounded-xl object-cover"
                            onError={(e) => { e.target.src = '/placeholder-car.svg'; }}
                        />
                        <div className="flex-1">
                            <h3 className="font-semibold text-surface-900">{car.name}</h3>
                            <p className="text-xs text-surface-400">{car.brand} • {car.year}</p>
                            <div className="flex gap-3 mt-2 text-xs text-surface-500">
                                <span className="flex items-center gap-1"><FaGasPump /> {car.fuel_type}</span>
                                <span className="flex items-center gap-1"><FaCog /> {car.transmission}</span>
                                <span className="flex items-center gap-1"><FaUsers /> {car.seats}</span>
                            </div>
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="bg-white rounded-2xl border border-surface-100 p-6">
                        <h3 className="text-sm font-semibold text-surface-900 mb-4">Select Dates</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-surface-500 mb-1.5">Pickup Date</label>
                                <DatePicker
                                    selected={pickupDate}
                                    onChange={setPickupDate}
                                    minDate={new Date()}
                                    selectsStart
                                    startDate={pickupDate}
                                    endDate={returnDate}
                                    placeholderText="Select pickup date"
                                    dateFormat="yyyy-MM-dd"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-surface-500 mb-1.5">Return Date</label>
                                <DatePicker
                                    selected={returnDate}
                                    onChange={setReturnDate}
                                    minDate={pickupDate || new Date()}
                                    selectsEnd
                                    startDate={pickupDate}
                                    endDate={returnDate}
                                    placeholderText="Select return date"
                                    dateFormat="yyyy-MM-dd"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Payment Method */}
                    <div className="bg-white rounded-2xl border border-surface-100 p-6">
                        <h3 className="text-sm font-semibold text-surface-900 mb-4">Payment Method</h3>
                        <div className="space-y-2">
                            {PAYMENT_METHODS.map((pm) => {
                                const isPoints = pm.id === 'points';
                                const notEnoughPoints = isPoints && parseFloat(user?.wallet_balance || 0) < totalPrice;

                                return (
                                    <label
                                        key={pm.id}
                                        className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${paymentMethod === pm.id
                                            ? 'border-brand-500 bg-brand-50/50'
                                            : notEnoughPoints
                                                ? 'border-surface-100 opacity-50 cursor-not-allowed'
                                                : 'border-surface-100 hover:border-surface-200 cursor-pointer'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value={pm.id}
                                            checked={paymentMethod === pm.id}
                                            onChange={(e) => {
                                                if (!notEnoughPoints) setPaymentMethod(e.target.value);
                                            }}
                                            disabled={notEnoughPoints}
                                            className="sr-only"
                                        />
                                        <span className="text-xl">{pm.icon}</span>
                                        <div className="flex flex-col flex-1">
                                            <span className="text-sm font-medium text-surface-800">{pm.label}</span>
                                            {isPoints && (
                                                <span className={`text-xs ${notEnoughPoints ? 'text-red-500' : 'text-surface-500'}`}>
                                                    Balance: {parseFloat(user?.wallet_balance || 0).toLocaleString()} Pts
                                                    {notEnoughPoints && ' (Insufficient)'}
                                                </span>
                                            )}
                                        </div>
                                        {paymentMethod === pm.id && (
                                            <FaCheckCircle className="ml-auto text-brand-500" />
                                        )}
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || !pickupDate || !returnDate}
                        className="w-full py-4 gradient-brand text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.01] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                        <FiCreditCard />
                        {submitting ? 'Processing...' : `Confirm & Pay ₹${totalPrice.toLocaleString()}`}
                    </button>
                </form>

                {/* Price Summary */}
                <div className="lg:col-span-2">
                    <div className="sticky top-20 bg-white rounded-2xl border border-surface-100 p-6 shadow-sm">
                        <h3 className="text-sm font-semibold text-surface-900 mb-4">Price Summary</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-surface-500">Price per day</span>
                                <span className="font-medium">₹{Number(car.price_per_day).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-surface-500">Duration</span>
                                <span className="font-medium">{days > 0 ? `${days} day${days > 1 ? 's' : ''}` : '—'}</span>
                            </div>
                            <hr className="border-surface-100" />
                            <div className="flex justify-between text-base">
                                <span className="font-semibold text-surface-900">Total</span>
                                <span className="font-bold text-brand-600">₹{totalPrice > 0 ? totalPrice.toLocaleString() : '—'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
