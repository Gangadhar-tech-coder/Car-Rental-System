import { useState } from 'react';
import { FiSearch, FiX, FiSliders } from 'react-icons/fi';

const FUEL_TYPES = ['petrol', 'diesel', 'electric', 'hybrid'];
const TRANSMISSIONS = ['manual', 'automatic'];

export default function FilterSidebar({ filters, onChange, onClear }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleChange = (key, value) => {
        onChange({ ...filters, [key]: value });
    };

    const filterContent = (
        <div className="space-y-5">
            {/* Search */}
            <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">Search</label>
                <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                    <input
                        type="text"
                        placeholder="Brand, model, city..."
                        value={filters.search || ''}
                        onChange={(e) => handleChange('search', e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                    />
                </div>
            </div>

            {/* Fuel Type */}
            <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">Fuel Type</label>
                <select
                    value={filters.fuel_type || ''}
                    onChange={(e) => handleChange('fuel_type', e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none bg-white transition-all capitalize"
                >
                    <option value="">All</option>
                    {FUEL_TYPES.map((ft) => (
                        <option key={ft} value={ft} className="capitalize">{ft}</option>
                    ))}
                </select>
            </div>

            {/* Transmission */}
            <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">Transmission</label>
                <select
                    value={filters.transmission || ''}
                    onChange={(e) => handleChange('transmission', e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none bg-white transition-all capitalize"
                >
                    <option value="">All</option>
                    {TRANSMISSIONS.map((t) => (
                        <option key={t} value={t} className="capitalize">{t}</option>
                    ))}
                </select>
            </div>

            {/* Price Range */}
            <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">Price Range (₹/day)</label>
                <div className="flex gap-2">
                    <input
                        type="number"
                        placeholder="Min"
                        value={filters.min_price || ''}
                        onChange={(e) => handleChange('min_price', e.target.value)}
                        className="w-1/2 px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                    />
                    <input
                        type="number"
                        placeholder="Max"
                        value={filters.max_price || ''}
                        onChange={(e) => handleChange('max_price', e.target.value)}
                        className="w-1/2 px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                    />
                </div>
            </div>

            {/* Seats */}
            <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">Minimum Seats</label>
                <input
                    type="number"
                    min="1"
                    max="12"
                    placeholder="e.g. 5"
                    value={filters.seats || ''}
                    onChange={(e) => handleChange('seats', e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                />
            </div>

            {/* Location */}
            <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">Location</label>
                <input
                    type="text"
                    placeholder="City or area..."
                    value={filters.location || ''}
                    onChange={(e) => handleChange('location', e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                />
            </div>

            {/* Actions */}
            <button
                onClick={onClear}
                className="w-full py-2.5 text-sm font-medium text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200 transition-colors"
            >
                Clear All Filters
            </button>
        </div>
    );

    return (
        <>
            {/* Mobile Toggle */}
            <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-white border border-surface-200 rounded-lg text-sm font-medium text-surface-700 shadow-sm hover:shadow transition-all"
            >
                <FiSliders /> Filters
            </button>

            {/* Desktop Sidebar */}
            <div className="hidden lg:block w-64 shrink-0">
                <div className="sticky top-20 bg-white rounded-2xl border border-surface-100 p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-surface-900 uppercase tracking-wider mb-4">Filters</h3>
                    {filterContent}
                </div>
            </div>

            {/* Mobile Overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
                    <div className="absolute right-0 top-0 bottom-0 w-80 bg-white p-5 overflow-y-auto animate-slide-in shadow-2xl">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-sm font-bold text-surface-900 uppercase tracking-wider">Filters</h3>
                            <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-surface-100">
                                <FiX className="text-lg" />
                            </button>
                        </div>
                        {filterContent}
                    </div>
                </div>
            )}
        </>
    );
}
