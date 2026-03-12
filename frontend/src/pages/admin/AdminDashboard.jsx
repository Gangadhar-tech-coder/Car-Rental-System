import { useEffect, useState } from 'react';
import { FiUsers, FiTruck, FiCalendar, FiDollarSign } from 'react-icons/fi';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, BarElement, PointElement, LineElement,
    ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import api from '../../api/axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

const statConfigs = [
    { key: 'total_users', label: 'Total Users', icon: FiUsers, color: 'from-blue-500 to-blue-600' },
    { key: 'total_cars', label: 'Total Cars', icon: FiTruck, color: 'from-emerald-500 to-emerald-600' },
    { key: 'total_bookings', label: 'Total Bookings', icon: FiCalendar, color: 'from-purple-500 to-purple-600' },
    { key: 'total_revenue', label: 'Revenue', icon: FiDollarSign, color: 'from-amber-500 to-amber-600', prefix: '₹' },
];

export default function AdminDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/analytics/').then((res) => setData(res.data)).catch(() => { }).finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-white rounded-2xl animate-pulse" />)}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {[...Array(3)].map((_, i) => <div key={i} className="h-72 bg-white rounded-2xl animate-pulse" />)}
                </div>
            </div>
        );
    }

    if (!data) return <p className="text-surface-500">Failed to load analytics.</p>;

    const bookingChartData = {
        labels: data.monthly_bookings.map((m) => m.month),
        datasets: [{
            label: 'Bookings',
            data: data.monthly_bookings.map((m) => m.count),
            backgroundColor: 'rgba(52, 120, 255, 0.2)',
            borderColor: 'rgba(52, 120, 255, 1)',
            borderWidth: 2,
            borderRadius: 8,
        }],
    };

    const revenueChartData = {
        labels: data.monthly_revenue.map((m) => m.month),
        datasets: [{
            label: 'Revenue (₹)',
            data: data.monthly_revenue.map((m) => m.total),
            fill: true,
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderColor: 'rgba(16, 185, 129, 1)',
            borderWidth: 2,
            pointBackgroundColor: 'rgba(16, 185, 129, 1)',
            tension: 0.4,
        }],
    };

    const statusData = {
        labels: data.status_breakdown.map((s) => s.booking_status),
        datasets: [{
            data: data.status_breakdown.map((s) => s.count),
            backgroundColor: ['#f59e0b', '#10b981', '#ef4444', '#3b82f6'],
            borderWidth: 0,
        }],
    };

    const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-surface-900">Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statConfigs.map((stat) => (
                    <div key={stat.key} className="bg-white rounded-2xl border border-surface-100 p-5 shadow-sm card-hover">
                        <div className="flex items-center justify-between mb-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center text-white`}>
                                <stat.icon className="text-lg" />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-surface-900">
                            {stat.prefix || ''}{Number(data[stat.key]).toLocaleString()}
                        </p>
                        <p className="text-xs text-surface-400 mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Bookings */}
                <div className="bg-white rounded-2xl border border-surface-100 p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-surface-900 mb-4">Monthly Bookings</h3>
                    <div className="h-64">
                        {data.monthly_bookings.length > 0 ? (
                            <Bar data={bookingChartData} options={chartOpts} />
                        ) : (
                            <div className="flex items-center justify-center h-full text-sm text-surface-400">No data yet</div>
                        )}
                    </div>
                </div>

                {/* Monthly Revenue */}
                <div className="bg-white rounded-2xl border border-surface-100 p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-surface-900 mb-4">Monthly Revenue</h3>
                    <div className="h-64">
                        {data.monthly_revenue.length > 0 ? (
                            <Line data={revenueChartData} options={chartOpts} />
                        ) : (
                            <div className="flex items-center justify-center h-full text-sm text-surface-400">No data yet</div>
                        )}
                    </div>
                </div>

                {/* Booking Status Breakdown */}
                <div className="bg-white rounded-2xl border border-surface-100 p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-surface-900 mb-4">Booking Status</h3>
                    <div className="h-64 flex items-center justify-center">
                        {data.status_breakdown.length > 0 ? (
                            <Doughnut data={statusData} options={{ ...chartOpts, plugins: { legend: { display: true, position: 'bottom' } } }} />
                        ) : (
                            <div className="text-sm text-surface-400">No data yet</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
