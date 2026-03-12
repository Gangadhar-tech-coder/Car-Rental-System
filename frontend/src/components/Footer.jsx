import { Link } from 'react-router-dom';
import { FaCar, FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export default function Footer() {
    return (
        <footer className="bg-surface-900 text-surface-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-lg gradient-brand flex items-center justify-center">
                                <FaCar className="text-white text-lg" />
                            </div>
                            <span className="text-xl font-bold text-white">DriveEase</span>
                        </Link>
                        <p className="text-sm leading-relaxed text-surface-400">
                            Premium car rental experience. Choose from our curated fleet and drive your dream car today.
                        </p>
                        <div className="flex gap-3 mt-5">
                            {[FaFacebook, FaTwitter, FaInstagram, FaLinkedin].map((Icon, i) => (
                                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-surface-800 flex items-center justify-center text-surface-400 hover:bg-brand-600 hover:text-white transition-all">
                                    <Icon className="text-sm" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Quick Links</h4>
                        <ul className="space-y-2.5">
                            {[
                                { to: '/', label: 'Home' },
                                { to: '/cars', label: 'Browse Cars' },
                                { to: '/dashboard', label: 'My Dashboard' },
                                { to: '/login', label: 'Sign In' },
                            ].map((link) => (
                                <li key={link.to}>
                                    <Link to={link.to} className="text-sm text-surface-400 hover:text-brand-400 transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h4>
                        <ul className="space-y-2.5">
                            {['FAQ', 'Terms & Conditions', 'Privacy Policy', 'Help Center'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-sm text-surface-400 hover:text-brand-400 transition-colors">
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Contact</h4>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2 text-sm text-surface-400">
                                <FiMail className="text-brand-400" /> support@driveease.com
                            </li>
                            <li className="flex items-center gap-2 text-sm text-surface-400">
                                <FiPhone className="text-brand-400" /> +91 98765 43210
                            </li>
                            <li className="flex items-center gap-2 text-sm text-surface-400">
                                <FiMapPin className="text-brand-400" /> Hyderabad, India
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-surface-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-2">
                    <p className="text-xs text-surface-500">© 2026 DriveEase. All rights reserved.</p>
                    <p className="text-xs text-surface-500">Made with ❤️ in India</p>
                </div>
            </div>
        </footer>
    );
}
