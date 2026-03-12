import { useState, useRef, useEffect } from 'react';
import { FiBell } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function NotificationBell() {
    const { isAuthenticated } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;
        const fetchNotifications = async () => {
            try {
                const [notifRes, countRes] = await Promise.all([
                    api.get('/notifications/'),
                    api.get('/notifications/unread-count/'),
                ]);
                setNotifications(notifRes.data.results || notifRes.data);
                setUnreadCount(countRes.data.unread_count);
            } catch {
                // ignore
            }
        };
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [isAuthenticated]);

    const markAllRead = async () => {
        try {
            await api.post('/notifications/read-all/');
            setUnreadCount(0);
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        } catch {
            // ignore
        }
    };

    if (!isAuthenticated) return null;

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(!open)}
                className="relative p-2 rounded-lg hover:bg-surface-100 transition-colors"
            >
                <FiBell className="text-xl text-surface-600" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse-glow">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-surface-100 overflow-hidden animate-fade-in-up z-50">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-surface-100">
                        <h3 className="text-sm font-semibold text-surface-900">Notifications</h3>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllRead}
                                className="text-xs text-brand-600 hover:text-brand-700 font-medium"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <p className="px-4 py-6 text-center text-sm text-surface-400">No notifications yet</p>
                        ) : (
                            notifications.slice(0, 10).map((n) => (
                                <div
                                    key={n.id}
                                    className={`px-4 py-3 border-b border-surface-50 hover:bg-surface-50 transition-colors ${!n.is_read ? 'bg-brand-50/50' : ''}`}
                                >
                                    <p className="text-sm text-surface-700">{n.message}</p>
                                    <p className="text-xs text-surface-400 mt-1">
                                        {new Date(n.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
