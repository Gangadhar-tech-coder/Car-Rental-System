import { useEffect, useState } from 'react';
import { FiCheck, FiX, FiCheckCircle } from 'react-icons/fi';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/bookings/?page_size=50').then((res) => setBookings(res.data.results || res.data))
            .catch(() => { }).finally(() => setLoading(false));
    }, []);

    const updateStatus = async (id, action) => {
        try {
            const { data } = await api.post(`/bookings/${id}/${action}/`);
            setBookings((prev) => prev.map((b) => b.id === id ? data : b));
            toast.success(`Booking ${action}${action === 'cancel' ? 'led' : 'ed'}`);
        } catch { toast.error('Action failed'); }
    };

    const statusColors = {
        pending: 'bg-yellow-50 text-yellow-700',
        confirmed: 'bg-green-50 text-green-700',
        cancelled: 'bg-red-50 text-red-700',
        completed: 'bg-blue-50 text-blue-700',
    };

    const paymentColors = {
        unpaid: 'bg-red-50 text-red-600',
        paid: 'bg-green-50 text-green-600',
        refunded: 'bg-purple-50 text-purple-600',
    };

    return (
        <div>
            <h1 className="text-2xl font-bold text-surface-900 mb-6">Manage Bookings</h1>

            {loading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />)}</div>
            ) : bookings.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-surface-100">
                    <p className="text-surface-400">No bookings yet.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-surface-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-surface-50 border-b border-surface-100">
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">#</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">Customer</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden md:table-cell">Car</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden sm:table-cell">Dates</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">Amount</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">Status</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden sm:table-cell">Payment</th>
                                    <th className="text-right px-4 py-3 font-semibold text-surface-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map((b) => (
                                    <tr key={b.id} className="border-b border-surface-50 hover:bg-surface-50 transition-colors">
                                        <td className="px-4 py-3 font-medium text-surface-800">{b.id}</td>
                                        <td className="px-4 py-3 text-surface-600">{b.user_email}</td>
                                        <td className="px-4 py-3 text-surface-600 hidden md:table-cell">{b.car_details?.name || `#${b.car}`}</td>
                                        <td className="px-4 py-3 text-surface-500 hidden sm:table-cell text-xs">
                                            {b.pickup_date} → {b.return_date}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-surface-800">₹{Number(b.total_price).toLocaleString()}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${statusColors[b.booking_status] || ''}`}>
                                                {b.booking_status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 hidden sm:table-cell">
                                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${paymentColors[b.payment_status] || ''}`}>
                                                {b.payment_status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                {b.booking_status === 'pending' && (
                                                    <button onClick={() => updateStatus(b.id, 'confirm')} title="Confirm" className="p-2 rounded-lg text-green-600 hover:bg-green-50">
                                                        <FiCheck />
                                                    </button>
                                                )}
                                                {b.booking_status === 'confirmed' && (
                                                    <button onClick={() => updateStatus(b.id, 'complete')} title="Complete" className="p-2 rounded-lg text-blue-600 hover:bg-blue-50">
                                                        <FiCheckCircle />
                                                    </button>
                                                )}
                                                {['pending', 'confirmed'].includes(b.booking_status) && (
                                                    <button onClick={() => updateStatus(b.id, 'cancel')} title="Cancel" className="p-2 rounded-lg text-red-600 hover:bg-red-50">
                                                        <FiX />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
