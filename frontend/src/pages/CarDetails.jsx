import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaGasPump, FaCog, FaUsers, FaCalendar, FaMapMarkerAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { FiHeart, FiArrowLeft } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import StarRating from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function CarDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const [car, setCar] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [imgIdx, setImgIdx] = useState(0);
    const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [carRes, reviewRes] = await Promise.all([
                    api.get(`/cars/${id}/`),
                    api.get(`/reviews/?car_id=${id}`),
                ]);
                setCar(carRes.data);
                setReviews(reviewRes.data.results || reviewRes.data);
            } catch {
                toast.error('Failed to load car details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const submitReview = async (e) => {
        e.preventDefault();
        if (!reviewForm.rating) return toast.error('Please select a rating');
        setSubmitting(true);
        try {
            const { data } = await api.post('/reviews/', {
                car: id,
                rating: reviewForm.rating,
                comment: reviewForm.comment,
            });
            setReviews((prev) => [data, ...prev]);
            setReviewForm({ rating: 0, comment: '' });
            toast.success('Review submitted!');
        } catch {
            toast.error('Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-surface-200 rounded w-48" />
                    <div className="h-96 bg-surface-200 rounded-2xl" />
                    <div className="grid grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-surface-200 rounded-xl" />)}
                    </div>
                </div>
            </div>
        );
    }

    if (!car) {
        return (
            <div className="text-center py-20">
                <h2 className="text-xl font-semibold text-surface-700">Car not found</h2>
                <Link to="/cars" className="text-brand-600 mt-4 inline-block">← Back to Cars</Link>
            </div>
        );
    }

    const images = car.images?.length > 0 ? car.images : [{ id: 0, image: '/placeholder-car.svg' }];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Back */}
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-surface-500 hover:text-brand-600 mb-6 transition-colors">
                <FiArrowLeft /> Back
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column — Images + Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Image Carousel */}
                    <div className="relative rounded-2xl overflow-hidden bg-surface-100 h-[400px]">
                        <img
                            src={images[imgIdx]?.image}
                            alt={car.name}
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = '/placeholder-car.svg'; }}
                        />
                        {images.length > 1 && (
                            <>
                                <button
                                    onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                                >
                                    <FaChevronLeft className="text-surface-700" />
                                </button>
                                <button
                                    onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                                >
                                    <FaChevronRight className="text-surface-700" />
                                </button>
                            </>
                        )}
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                            {images.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setImgIdx(i)}
                                    className={`w-2.5 h-2.5 rounded-full transition-all ${i === imgIdx ? 'bg-white w-6' : 'bg-white/50'}`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Thumbnails */}
                    {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {images.map((img, i) => (
                                <button
                                    key={img.id}
                                    onClick={() => setImgIdx(i)}
                                    className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-brand-500' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                >
                                    <img src={img.image} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.src = '/placeholder-car.svg'; }} />
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Car Info */}
                    <div className="bg-white rounded-2xl border border-surface-100 p-6">
                        <div className="flex items-start justify-between gap-4 mb-4">
                            <div>
                                <h1 className="text-2xl font-bold text-surface-900">{car.name}</h1>
                                <p className="text-surface-500">{car.brand} • {car.model} • {car.year}</p>
                            </div>
                            <div className="text-right shrink-0">
                                <p className="text-2xl font-bold text-brand-600">₹{Number(car.price_per_day).toLocaleString()}</p>
                                <p className="text-xs text-surface-400">per day</p>
                            </div>
                        </div>

                        {/* Specs Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                            {[
                                { icon: FaGasPump, label: 'Fuel', value: car.fuel_type },
                                { icon: FaCog, label: 'Transmission', value: car.transmission },
                                { icon: FaUsers, label: 'Seats', value: car.seats },
                                { icon: FaCalendar, label: 'Year', value: car.year },
                            ].map((spec) => (
                                <div key={spec.label} className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                                    <spec.icon className="text-brand-500" />
                                    <div>
                                        <p className="text-[11px] text-surface-400 uppercase">{spec.label}</p>
                                        <p className="text-sm font-semibold text-surface-800 capitalize">{spec.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Description */}
                        {car.description && (
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-surface-900 mb-2">Description</h3>
                                <p className="text-sm text-surface-600 leading-relaxed">{car.description}</p>
                            </div>
                        )}

                        {/* Location */}
                        <div className="flex items-center gap-2 text-sm text-surface-500">
                            <FaMapMarkerAlt className="text-brand-500" />
                            {car.location}
                        </div>
                    </div>

                    {/* Map */}
                    {car.latitude && car.longitude && (
                        <div className="bg-white rounded-2xl border border-surface-100 p-4 overflow-hidden">
                            <h3 className="text-sm font-semibold text-surface-900 mb-3">Location</h3>
                            <div className="h-64 rounded-xl overflow-hidden">
                                <MapContainer center={[car.latitude, car.longitude]} zoom={13} className="h-full w-full" scrollWheelZoom={false}>
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    <Marker position={[car.latitude, car.longitude]}>
                                        <Popup>{car.name} — {car.location}</Popup>
                                    </Marker>
                                </MapContainer>
                            </div>
                        </div>
                    )}

                    {/* Reviews */}
                    <div className="bg-white rounded-2xl border border-surface-100 p-6">
                        <h3 className="text-lg font-semibold text-surface-900 mb-4">
                            Reviews {reviews.length > 0 && `(${reviews.length})`}
                        </h3>

                        {/* Review Form */}
                        {isAuthenticated && (
                            <form onSubmit={submitReview} className="mb-6 p-4 bg-surface-50 rounded-xl">
                                <p className="text-sm font-medium text-surface-700 mb-2">Leave a review</p>
                                <StarRating rating={reviewForm.rating} onRate={(r) => setReviewForm((f) => ({ ...f, rating: r }))} />
                                <textarea
                                    placeholder="Share your experience..."
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                                    rows={3}
                                    className="w-full mt-3 p-3 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                                />
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="mt-3 px-5 py-2 gradient-brand text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg disabled:opacity-50 transition-all"
                                >
                                    {submitting ? 'Submitting...' : 'Submit Review'}
                                </button>
                            </form>
                        )}

                        {/* Review List */}
                        {reviews.length === 0 ? (
                            <p className="text-sm text-surface-400 text-center py-6">No reviews yet. Be the first to review!</p>
                        ) : (
                            <div className="space-y-4">
                                {reviews.map((review) => (
                                    <div key={review.id} className="flex gap-3 p-4 bg-surface-50 rounded-xl">
                                        <div className="w-9 h-9 rounded-full gradient-brand flex items-center justify-center text-white text-sm font-semibold shrink-0">
                                            {review.user_name?.[0] || review.user_email?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="text-sm font-semibold text-surface-800">{review.user_name || review.user_email}</p>
                                                <StarRating rating={review.rating} size="sm" />
                                            </div>
                                            <p className="text-sm text-surface-600">{review.comment}</p>
                                            <p className="text-xs text-surface-400 mt-1">
                                                {new Date(review.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column — Booking Card */}
                <div className="lg:col-span-1">
                    <div className="sticky top-20 bg-white rounded-2xl border border-surface-100 p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-surface-900 mb-1">Book This Car</h3>
                        <p className="text-sm text-surface-400 mb-6">Reserve now and pay later</p>

                        <div className="space-y-4 mb-6">
                            <div className="flex items-center justify-between py-3 border-b border-surface-100">
                                <span className="text-sm text-surface-500">Price per day</span>
                                <span className="text-sm font-semibold text-surface-900">₹{Number(car.price_per_day).toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-surface-100">
                                <span className="text-sm text-surface-500">Rating</span>
                                <div className="flex items-center gap-1">
                                    <StarRating rating={car.average_rating} size="sm" />
                                    <span className="text-xs text-surface-400">({car.review_count})</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between py-3">
                                <span className="text-sm text-surface-500">Status</span>
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${car.availability_status ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                    {car.availability_status ? 'Available' : 'Unavailable'}
                                </span>
                            </div>
                        </div>

                        {car.availability_status ? (
                            isAuthenticated ? (
                                <Link
                                    to={`/booking/${car.id}`}
                                    className="block w-full py-3.5 gradient-brand text-white text-center font-semibold rounded-xl shadow-md hover:shadow-lg hover:scale-[1.01] transition-all"
                                >
                                    Book Now
                                </Link>
                            ) : (
                                <Link
                                    to="/login"
                                    className="block w-full py-3.5 gradient-brand text-white text-center font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
                                >
                                    Login to Book
                                </Link>
                            )
                        ) : (
                            <button disabled className="w-full py-3.5 bg-surface-200 text-surface-500 font-semibold rounded-xl cursor-not-allowed">
                                Not Available
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
