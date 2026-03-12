import { NavLink, Outlet } from 'react-router-dom';
import { FiBarChart2, FiTruck, FiCalendar, FiUsers } from 'react-icons/fi';

const NAV_ITEMS = [
    { to: '/admin', end: true, icon: FiBarChart2, label: 'Analytics' },
    { to: '/admin/cars', icon: FiTruck, label: 'Cars' },
    { to: '/admin/bookings', icon: FiCalendar, label: 'Bookings' },
    { to: '/admin/users', icon: FiUsers, label: 'Users' },
];

export default function AdminLayout() {
    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            {/* Sidebar */}
            <aside className="hidden lg:flex flex-col w-60 bg-surface-900 text-white shrink-0">
                <div className="px-5 py-6 border-b border-surface-800">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-surface-400">Admin Panel</h2>
                </div>
                <nav className="flex-1 px-3 py-4 space-y-1">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-brand-600 text-white shadow-lg' : 'text-surface-400 hover:bg-surface-800 hover:text-white'
                                }`
                            }
                        >
                            <item.icon className="text-lg" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            {/* Mobile Nav */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-surface-200 px-2 py-1.5 flex justify-around">
                {NAV_ITEMS.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                            `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isActive ? 'text-brand-600' : 'text-surface-400'
                            }`
                        }
                    >
                        <item.icon className="text-lg" />
                        {item.label}
                    </NavLink>
                ))}
            </div>

            {/* Content */}
            <main className="flex-1 p-6 lg:p-8 bg-surface-50 overflow-y-auto pb-20 lg:pb-8">
                <Outlet />
            </main>
        </div>
    );
}
