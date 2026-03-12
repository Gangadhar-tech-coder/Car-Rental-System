import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiShield, FiClock, FiMapPin } from 'react-icons/fi';
import { FaCar, FaStar } from 'react-icons/fa';
import CarCard from '../components/CarCard';
import api from '../api/axios';

export default function Home() {
    const [featuredCars, setFeaturedCars] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        api.get('/cars/?page_size=6').then((res) => {
            setFeaturedCars(res.data.results || res.data);
        }).catch(() => { });
    }, []);

    return (
        <div>
            {/* ── Hero Section ── */}
            <section className="relative gradient-hero text-white overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-brand-400/8 rounded-full blur-3xl" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur rounded-full text-sm font-medium text-brand-200 mb-6 animate-fade-in-up">
                            <FaStar className="text-accent-400" /> Rated #1 Car Rental Platform
                        </div>
                        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                            Drive Your Dream
                            <br />
                            <span className="text-gradient">Car Today</span>
                        </h1>
                        <p className="text-lg text-surface-300 mb-8 max-w-xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                            Explore a curated fleet of premium vehicles. Book in minutes, hit the road in seconds. Your perfect ride is just a click away.
                        </p>

                        {/* Search Bar */}
                        <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                            <div className="relative flex-1">
                                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 text-lg" />
                                <input
                                    type="text"
                                    placeholder="Search by brand, model, or city..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-11 pr-4 py-4 rounded-xl text-surface-900 bg-white shadow-lg text-sm focus:ring-4 focus:ring-brand-400/20 outline-none"
                                />
                            </div>
                            <Link
                                to={`/cars${searchQuery ? `?search=${searchQuery}` : ''}`}
                                className="px-8 py-4 gradient-brand rounded-xl font-semibold text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all text-center"
                            >
                                Find Cars
                            </Link>
                        </div>

                        {/* Stats */}
                        <div className="flex flex-wrap gap-8 mt-12 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                            {[
                                { value: '500+', label: 'Premium Cars' },
                                { value: '50K+', label: 'Happy Customers' },
                                { value: '100+', label: 'Cities' },
                            ].map((stat) => (
                                <div key={stat.label}>
                                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                                    <p className="text-sm text-surface-400">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── How It Works ── */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-bold text-surface-900 mb-3">How It Works</h2>
                        <p className="text-surface-500 max-w-lg mx-auto">Rent a car in three simple steps. Fast, easy, and hassle-free.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { icon: FiSearch, title: 'Search & Choose', desc: 'Browse our wide selection of premium cars. Filter by brand, price, and features to find your perfect match.', color: 'bg-brand-50 text-brand-600' },
                            { icon: FiShield, title: 'Book & Pay', desc: 'Complete your booking in minutes with our secure payment system. Get instant confirmation and e-receipt.', color: 'bg-green-50 text-green-600' },
                            { icon: FiClock, title: 'Pick Up & Drive', desc: 'Pick up your car from the designated location. Enjoy the ride with 24/7 roadside assistance.', color: 'bg-purple-50 text-purple-600' },
                        ].map((step, i) => (
                            <div key={i} className="relative p-8 bg-surface-50 rounded-2xl border border-surface-100 card-hover group">
                                <div className="absolute -top-0 -left-0 w-8 h-8 rounded-br-xl rounded-tl-2xl gradient-brand flex items-center justify-center text-white text-sm font-bold">
                                    {i + 1}
                                </div>
                                <div className={`w-14 h-14 rounded-xl ${step.color} flex items-center justify-center mb-5`}>
                                    <step.icon className="text-2xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-surface-900 mb-2">{step.title}</h3>
                                <p className="text-sm text-surface-500 leading-relaxed">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Featured Cars ── */}
            <section className="py-20 bg-surface-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <h2 className="text-3xl font-bold text-surface-900 mb-2">Featured Cars</h2>
                            <p className="text-surface-500">Hand-picked vehicles ready for your next adventure</p>
                        </div>
                        <Link to="/cars" className="hidden sm:flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-brand-600 border border-brand-200 rounded-lg hover:bg-brand-50 transition-colors">
                            View All
                        </Link>
                    </div>

                    {featuredCars.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {featuredCars.slice(0, 6).map((car) => (
                                <CarCard key={car.id} car={car} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <FaCar className="text-4xl text-surface-300 mx-auto mb-4" />
                            <p className="text-surface-500">No cars available yet. Check back soon!</p>
                        </div>
                    )}

                    <div className="sm:hidden text-center mt-8">
                        <Link to="/cars" className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white gradient-brand rounded-lg shadow-md">
                            View All Cars
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── CTA Section ── */}
            <section className="py-20 gradient-brand text-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Hit the Road?</h2>
                    <p className="text-lg text-brand-100 mb-8 max-w-2xl mx-auto">
                        Join thousands of happy customers. Sign up today and get exclusive deals on your first rental.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/register" className="px-8 py-3.5 bg-white text-brand-600 font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                            Get Started Free
                        </Link>
                        <Link to="/cars" className="px-8 py-3.5 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-all">
                            Browse Cars
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
