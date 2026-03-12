import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiLogOut, FiGrid, FiChevronDown } from 'react-icons/fi';
import { FaCar } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 glass shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-lg gradient-brand flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                            <FaCar className="text-white text-lg" />
                        </div>
                        <span className="text-xl font-bold text-gradient">DriveEase</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        <Link to="/" className="px-4 py-2 text-sm font-medium text-surface-700 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition-colors">
                            Home
                        </Link>
                        <Link to="/cars" className="px-4 py-2 text-sm font-medium text-surface-700 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition-colors">
                            Cars
                        </Link>
                        {isAdmin && (
                            <Link to="/admin" className="px-4 py-2 text-sm font-medium text-surface-700 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition-colors">
                                Admin
                            </Link>
                        )}
                    </div>

                    {/* Right Section */}
                    <div className="hidden md:flex items-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <NotificationBell />
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setDropdownOpen(!dropdownOpen)}
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-surface-100 transition-colors"
                                    >
                                        <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center text-white text-sm font-semibold">
                                            {user?.first_name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                        <span className="text-sm font-medium text-surface-700 max-w-[120px] truncate">
                                            {user?.first_name || user?.email?.split('@')[0]}
                                        </span>
                                        <FiChevronDown className={`text-surface-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {dropdownOpen && (
                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-surface-100 py-1 animate-fade-in-up z-50">
                                            <Link
                                                to="/dashboard"
                                                className="flex items-center gap-2 px-4 py-2.5 text-sm text-surface-700 hover:bg-surface-50"
                                                onClick={() => setDropdownOpen(false)}
                                            >
                                                <FiUser className="text-surface-400" />
                                                Dashboard
                                            </Link>
                                            {isAdmin && (
                                                <Link
                                                    to="/admin"
                                                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-surface-700 hover:bg-surface-50"
                                                    onClick={() => setDropdownOpen(false)}
                                                >
                                                    <FiGrid className="text-surface-400" />
                                                    Admin Panel
                                                </Link>
                                            )}
                                            <hr className="my-1 border-surface-100" />
                                            <button
                                                onClick={handleLogout}
                                                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                            >
                                                <FiLogOut />
                                                Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="px-4 py-2 text-sm font-medium text-surface-700 hover:text-brand-600 transition-colors"
                                >
                                    Log in
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-5 py-2 text-sm font-semibold text-white gradient-brand rounded-lg shadow-md hover:shadow-lg hover:scale-[1.02] transition-all"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Toggle */}
                    <button
                        className="md:hidden p-2 rounded-lg hover:bg-surface-100 transition-colors"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden border-t border-surface-100 bg-white animate-fade-in-up">
                    <div className="px-4 py-3 space-y-1">
                        <Link to="/" className="block px-3 py-2 rounded-lg text-sm font-medium text-surface-700 hover:bg-brand-50 hover:text-brand-600" onClick={() => setMobileOpen(false)}>
                            Home
                        </Link>
                        <Link to="/cars" className="block px-3 py-2 rounded-lg text-sm font-medium text-surface-700 hover:bg-brand-50 hover:text-brand-600" onClick={() => setMobileOpen(false)}>
                            Cars
                        </Link>
                        {isAuthenticated ? (
                            <>
                                <Link to="/dashboard" className="block px-3 py-2 rounded-lg text-sm font-medium text-surface-700 hover:bg-brand-50 hover:text-brand-600" onClick={() => setMobileOpen(false)}>
                                    Dashboard
                                </Link>
                                {isAdmin && (
                                    <Link to="/admin" className="block px-3 py-2 rounded-lg text-sm font-medium text-surface-700 hover:bg-brand-50 hover:text-brand-600" onClick={() => setMobileOpen(false)}>
                                        Admin
                                    </Link>
                                )}
                                <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="block px-3 py-2 rounded-lg text-sm font-medium text-surface-700 hover:bg-brand-50" onClick={() => setMobileOpen(false)}>
                                    Log in
                                </Link>
                                <Link to="/register" className="block px-3 py-2 rounded-lg text-sm font-semibold text-white gradient-brand text-center" onClick={() => setMobileOpen(false)}>
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
