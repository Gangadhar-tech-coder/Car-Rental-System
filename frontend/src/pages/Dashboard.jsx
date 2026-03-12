import { useState, useEffect } from 'react';
import { FiUser, FiCalendar, FiHeart, FiEdit2, FiLock, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import CarCard from '../components/CarCard';

const TABS = [
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'bookings', label: 'Bookings', icon: FiCalendar },
    { id: 'wishlist', label: 'Wishlist', icon: FiHeart },
];

export default function Dashboard() {
    const { user, fetchProfile } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [bookings, setBookings] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(false);
    const [loadingWishlist, setLoadingWishlist] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [profileForm, setProfileForm] = useState({});
    const [passwordForm, setPasswordForm] = useState({ old_password: '', new_password: '' });
    const [showPasswordForm, setShowPasswordForm] = useState(false);

    useEffect(() => {
        if (user) {
            setProfileForm({
                first_name: user.first_name || '', last_name: user.last_name || '',
                phone: user.phone || '', driving_license: user.driving_license || '',
            });
        }
    }, [user]);

    useEffect(() => {
        if (activeTab === 'bookings') {
            setLoadingBookings(true);
            api.get('/bookings/').then((res) => setBookings(res.data.results || res.data))
                .catch(() => { }).finally(() => setLoadingBookings(false));
        }
        if (activeTab === 'wishlist') {
            setLoadingWishlist(true);
            api.get('/wishlist/').then((res) => setWishlist(res.data.results || res.data))
                .catch(() => { }).finally(() => setLoadingWishlist(false));
        }
    }, [activeTab]);

    const saveProfile = async () => {
        try {
            await api.patch('/auth/profile/', profileForm);
            await fetchProfile();
            setEditMode(false);
            toast.success('Profile updated!');
        } catch { toast.error('Failed to update profile'); }
    };

    const changePassword = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/change-password/', passwordForm);
            setPasswordForm({ old_password: '', new_password: '' });
            setShowPasswordForm(false);
            toast.success('Password changed!');
        } catch (err) {
            toast.error(err.response?.data?.old_password?.[0] || err.response?.data?.new_password?.[0] || 'Failed');
        }
    };

    const cancelBooking = async (bookingId) => {
        try {
            await api.post(`/bookings/${bookingId}/cancel/`);
            setBookings((prev) => prev.map((b) => b.id === bookingId ? { ...b, booking_status: 'cancelled' } : b));
            toast.success('Booking cancelled');
        } catch { toast.error('Failed to cancel booking'); }
    };

    const removeWishlist = async (wishlistId) => {
        try {
            await api.delete(`/wishlist/${wishlistId}/`);
            setWishlist((prev) => prev.filter((w) => w.id !== wishlistId));
            toast.success('Removed from wishlist');
        } catch { toast.error('Failed to remove'); }
    };

    const statusColors = {
        pending: 'bg-yellow-50 text-yellow-700',
        confirmed: 'bg-green-50 text-green-700',
        cancelled: 'bg-red-50 text-red-700',
        completed: 'bg-blue-50 text-blue-700',
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-2xl font-bold text-surface-900 mb-8">My Dashboard</h1>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Tab Navigation */}
                <div className="lg:w-56 shrink-0">
                    <div className="flex lg:flex-col gap-1 bg-white rounded-2xl border border-surface-100 p-2 shadow-sm overflow-x-auto">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab.id
                                    ? 'gradient-brand text-white shadow-md'
                                    : 'text-surface-600 hover:bg-surface-50'
                                    }`}
                            >
                                <tab.icon className="text-base" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* ── Profile Tab ── */}
                    {activeTab === 'profile' && (
                        <div className="bg-white rounded-2xl border border-surface-100 p-6 shadow-sm animate-fade-in-up">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-semibold text-surface-900">Profile Information</h2>
                                {!editMode && (
                                    <button onClick={() => setEditMode(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-brand-600 border border-brand-200 rounded-lg hover:bg-brand-50 transition-colors">
                                        <FiEdit2 /> Edit
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-surface-100">
                                <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center text-white text-2xl font-bold">
                                    {user?.first_name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <p className="text-lg font-semibold text-surface-900">{user?.first_name} {user?.last_name}</p>
                                    <p className="text-sm text-surface-500">{user?.email}</p>
                                    <span className="inline-block mt-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-brand-50 text-brand-600 capitalize">{user?.role || 'customer'}</span>
                                </div>
                            </div>

                            {editMode ? (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {['first_name', 'last_name', 'phone', 'driving_license'].map((field) => (
                                            <div key={field}>
                                                <label className="block text-xs font-medium text-surface-500 mb-1 capitalize">{field.replace('_', ' ')}</label>
                                                <input
                                                    value={profileForm[field]}
                                                    onChange={(e) => setProfileForm({ ...profileForm, [field]: e.target.value })}
                                                    className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={saveProfile} className="px-5 py-2 gradient-brand text-white text-sm font-semibold rounded-lg shadow">Save</button>
                                        <button onClick={() => setEditMode(false)} className="px-5 py-2 text-sm font-medium text-surface-600 border border-surface-200 rounded-lg hover:bg-surface-50">Cancel</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {[
                                        { label: 'Username', value: user?.username },
                                        { label: 'Email', value: user?.email },
                                        { label: 'Phone', value: user?.phone || '—' },
                                        { label: 'Driving License', value: user?.driving_license || '—' },
                                        { label: 'Joined', value: user?.date_joined ? new Date(user.date_joined).toLocaleDateString() : '—' },
                                    ].map((item) => (
                                        <div key={item.label}>
                                            <p className="text-xs font-medium text-surface-400 uppercase">{item.label}</p>
                                            <p className="text-sm font-medium text-surface-800 mt-0.5">{item.value}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Points Wallet Section */}
                            <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-white/10 flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold text-surface-900 mb-1">My Wallet</h3>
                                    <p className="text-sm text-surface-600">Use points to pay for your rentals</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-3xl mr-2">🪙</span>
                                    <span className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                                        {parseFloat(user?.wallet_balance || 0).toLocaleString()} Pts
                                    </span>
                                </div>
                            </div>

                            {/* Change Password */}
                            <div className="mt-6 pt-6 border-t border-surface-100">
                                {showPasswordForm ? (
                                    <form onSubmit={changePassword} className="space-y-3">
                                        <input type="password" placeholder="Current password" value={passwordForm.old_password} onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })} required className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 outline-none" />
                                        <input type="password" placeholder="New password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} required className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 outline-none" />
                                        <div className="flex gap-2">
                                            <button type="submit" className="px-5 py-2 gradient-brand text-white text-sm font-semibold rounded-lg">Change</button>
                                            <button type="button" onClick={() => setShowPasswordForm(false)} className="px-5 py-2 text-sm text-surface-600 border border-surface-200 rounded-lg">Cancel</button>
                                        </div>
                                    </form>
                                ) : (
                                    <button onClick={() => setShowPasswordForm(true)} className="flex items-center gap-2 text-sm font-medium text-surface-600 hover:text-brand-600 transition-colors">
                                        <FiLock /> Change Password
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── Bookings Tab ── */}
                    {activeTab === 'bookings' && (
                        <div className="animate-fade-in-up">
                            {loadingBookings ? (
                                <div className="space-y-4">
                                    {[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-surface-100 rounded-2xl animate-pulse" />)}
                                </div>
                            ) : bookings.length === 0 ? (
                                <div className="text-center py-16 bg-white rounded-2xl border border-surface-100">
                                    <FiCalendar className="text-4xl text-surface-300 mx-auto mb-3" />
                                    <p className="text-surface-500">No bookings yet</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {bookings.map((b) => (
                                        <div key={b.id} className="bg-white rounded-2xl border border-surface-100 p-5 shadow-sm">
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                                <img
                                                    src={b.car_details?.primary_image || '/placeholder-car.svg'}
                                                    alt={b.car_details?.name}
                                                    className="w-24 h-18 rounded-xl object-cover sm:shrink-0"
                                                    onError={(e) => { e.target.src = '/placeholder-car.svg'; }}
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h3 className="font-semibold text-surface-900">{b.car_details?.name || `Car #${b.car}`}</h3>
                                                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${statusColors[b.booking_status] || 'bg-surface-100 text-surface-600'}`}>
                                                            {b.booking_status}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-surface-500">Booking #{b.id}</p>
                                                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-surface-600">
                                                        <span>{b.pickup_date} → {b.return_date}</span>
                                                        <span className="font-semibold text-brand-600">₹{Number(b.total_price).toLocaleString()}</span>
                                                    </div>
                                                </div>
                                                {['pending', 'confirmed'].includes(b.booking_status) && (
                                                    <button
                                                        onClick={() => cancelBooking(b.id)}
                                                        className="shrink-0 flex items-center gap-1 px-4 py-2 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                                                    >
                                                        <FiX /> Cancel
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Wishlist Tab ── */}
                    {activeTab === 'wishlist' && (
                        <div className="animate-fade-in-up">
                            {loadingWishlist ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {[...Array(4)].map((_, i) => <div key={i} className="h-64 bg-surface-100 rounded-2xl animate-pulse" />)}
                                </div>
                            ) : wishlist.length === 0 ? (
                                <div className="text-center py-16 bg-white rounded-2xl border border-surface-100">
                                    <FiHeart className="text-4xl text-surface-300 mx-auto mb-3" />
                                    <p className="text-surface-500">Your wishlist is empty</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {wishlist.map((w) => (
                                        <div key={w.id} className="relative">
                                            <CarCard car={w.car_details || w.car} />
                                            <button
                                                onClick={() => removeWishlist(w.id)}
                                                className="absolute top-3 right-3 z-10 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                                            >
                                                <FiX />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
