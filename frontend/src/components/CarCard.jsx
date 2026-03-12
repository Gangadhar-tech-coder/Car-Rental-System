import { Link } from 'react-router-dom';
import { FaStar, FaGasPump, FaCog, FaUsers } from 'react-icons/fa';
import { FiHeart } from 'react-icons/fi';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function CarCard({ car }) {
    const { isAuthenticated } = useAuth();
    const [wishlisted, setWishlisted] = useState(false);

    const toggleWishlist = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isAuthenticated) return;
        try {
            const { data } = await api.post(`/wishlist/toggle/${car.id}/`);
            setWishlisted(data.status === 'added');
        } catch { /* ignore */ }
    };

    const imgSrc = car.primary_image || '/placeholder-car.svg';

    return (
        <Link
            to={`/cars/${car.id}`}
            className="group block bg-white rounded-2xl overflow-hidden shadow-sm border border-surface-100 card-hover"
        >
            {/* Image */}
            <div className="relative h-48 overflow-hidden bg-surface-100">
                <img
                    src={imgSrc}
                    alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { e.target.src = '/placeholder-car.svg'; }}
                />
                {/* Wishlist Button */}
                {isAuthenticated && (
                    <button
                        onClick={toggleWishlist}
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                    >
                        <FiHeart className={`text-lg ${wishlisted ? 'fill-red-500 text-red-500' : 'text-surface-500'}`} />
                    </button>
                )}
                {/* Price Badge */}
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full glass-dark text-white text-sm font-semibold">
                    ₹{Number(car.price_per_day).toLocaleString()}/day
                </div>
            </div>

            {/* Info */}
            <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                        <h3 className="font-semibold text-surface-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                            {car.name}
                        </h3>
                        <p className="text-xs text-surface-400 mt-0.5">{car.brand} • {car.year}</p>
                    </div>
                    {car.average_rating > 0 && (
                        <div className="flex items-center gap-1 px-2 py-0.5 bg-accent-400/10 rounded-full shrink-0">
                            <FaStar className="text-accent-400 text-xs" />
                            <span className="text-xs font-semibold text-accent-500">{car.average_rating}</span>
                        </div>
                    )}
                </div>

                {/* Specs */}
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-surface-100">
                    <div className="flex items-center gap-1.5 text-xs text-surface-500">
                        <FaGasPump className="text-surface-400" />
                        {car.fuel_type}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-surface-500">
                        <FaCog className="text-surface-400" />
                        {car.transmission}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-surface-500">
                        <FaUsers className="text-surface-400" />
                        {car.seats}
                    </div>
                </div>
            </div>
        </Link>
    );
}
