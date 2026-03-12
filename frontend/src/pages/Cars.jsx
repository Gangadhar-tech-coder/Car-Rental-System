import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { FaCar } from 'react-icons/fa';
import CarCard from '../components/CarCard';
import FilterSidebar from '../components/FilterSidebar';
import api from '../api/axios';

const EMPTY_FILTERS = {
    search: '', fuel_type: '', transmission: '', min_price: '',
    max_price: '', seats: '', location: '',
};

export default function Cars() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [filters, setFilters] = useState(() => ({
        ...EMPTY_FILTERS,
        search: searchParams.get('search') || '',
    }));

    const fetchCars = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.set('page', page);
            Object.entries(filters).forEach(([k, v]) => {
                if (v) params.set(k, v);
            });
            const { data } = await api.get(`/cars/?${params.toString()}`);
            setCars(data.results || data);
            const count = data.count || (data.results ? data.results.length : data.length);
            setTotalPages(Math.max(1, Math.ceil(count / 12)));
        } catch {
            setCars([]);
        } finally {
            setLoading(false);
        }
    }, [page, filters]);

    useEffect(() => {
        fetchCars();
    }, [fetchCars]);

    useEffect(() => {
        const params = {};
        Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
        setSearchParams(params, { replace: true });
    }, [filters, setSearchParams]);

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setPage(1);
    };

    const clearFilters = () => {
        setFilters(EMPTY_FILTERS);
        setPage(1);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-surface-900 mb-2">Browse Cars</h1>
                <p className="text-surface-500">Find the perfect ride for your next trip</p>
            </div>

            <div className="flex gap-8">
                {/* Filters */}
                <FilterSidebar filters={filters} onChange={handleFilterChange} onClear={clearFilters} />

                {/* Car Grid */}
                <div className="flex-1 min-w-0">
                    {/* Mobile Filters (button rendered by FilterSidebar) */}

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl border border-surface-100 overflow-hidden animate-pulse">
                                    <div className="h-48 bg-surface-200" />
                                    <div className="p-4 space-y-3">
                                        <div className="h-4 bg-surface-200 rounded w-3/4" />
                                        <div className="h-3 bg-surface-200 rounded w-1/2" />
                                        <div className="h-3 bg-surface-200 rounded w-2/3" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : cars.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                                {cars.map((car) => (
                                    <CarCard key={car.id} car={car} />
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-center gap-2 mt-10">
                                    <button
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="p-2.5 rounded-lg border border-surface-200 text-surface-600 hover:bg-surface-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <FiChevronLeft />
                                    </button>
                                    {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (page <= 3) {
                                            pageNum = i + 1;
                                        } else if (page >= totalPages - 2) {
                                            pageNum = totalPages - 4 + i;
                                        } else {
                                            pageNum = page - 2 + i;
                                        }
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => setPage(pageNum)}
                                                className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${page === pageNum
                                                        ? 'gradient-brand text-white shadow-md'
                                                        : 'border border-surface-200 text-surface-600 hover:bg-surface-50'
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                    <button
                                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        className="p-2.5 rounded-lg border border-surface-200 text-surface-600 hover:bg-surface-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <FiChevronRight />
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-20">
                            <FaCar className="text-5xl text-surface-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-surface-700 mb-2">No cars found</h3>
                            <p className="text-surface-400 mb-6">Try adjusting your filters or search terms</p>
                            <button onClick={clearFilters} className="px-6 py-2.5 gradient-brand text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg transition-all">
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
