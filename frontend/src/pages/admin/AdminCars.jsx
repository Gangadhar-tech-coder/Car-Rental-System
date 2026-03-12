import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiUpload } from 'react-icons/fi';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const EMPTY_CAR = {
    name: '', brand: '', model: '', year: new Date().getFullYear(), fuel_type: 'petrol',
    transmission: 'manual', seats: 5, price_per_day: '', location: '',
    latitude: '', longitude: '', description: '', availability_status: true,
};

export default function AdminCars() {
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCar, setEditingCar] = useState(null);
    const [form, setForm] = useState(EMPTY_CAR);
    const [saving, setSaving] = useState(false);

    const fetchCars = () => {
        setLoading(true);
        api.get('/cars/?page_size=50').then((res) => setCars(res.data.results || res.data))
            .catch(() => { }).finally(() => setLoading(false));
    };

    useEffect(fetchCars, []);

    const openCreate = () => {
        setEditingCar(null);
        setForm(EMPTY_CAR);
        setShowForm(true);
    };

    const openEdit = (car) => {
        setEditingCar(car);
        setForm({
            name: car.name, brand: car.brand, model: car.model, year: car.year,
            fuel_type: car.fuel_type, transmission: car.transmission, seats: car.seats,
            price_per_day: car.price_per_day, location: car.location,
            latitude: car.latitude || '', longitude: car.longitude || '',
            description: car.description || '', availability_status: car.availability_status,
        });
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingCar) {
                await api.put(`/cars/${editingCar.id}/`, form);
                toast.success('Car updated!');
            } else {
                await api.post('/cars/', form);
                toast.success('Car created!');
            }
            setShowForm(false);
            fetchCars();
        } catch (err) {
            const msg = err.response?.data ? Object.values(err.response.data).flat()[0] : 'Failed';
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    const deleteCar = async (id) => {
        if (!confirm('Delete this car?')) return;
        try {
            await api.delete(`/cars/${id}/`);
            setCars((prev) => prev.filter((c) => c.id !== id));
            toast.success('Car deleted');
        } catch { toast.error('Failed to delete'); }
    };

    const uploadImages = async (carId, files) => {
        const formData = new FormData();
        Array.from(files).forEach((f) => formData.append('images', f));
        try {
            await api.post(`/cars/${carId}/upload_images/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            toast.success('Images uploaded!');
            fetchCars();
        } catch { toast.error('Upload failed'); }
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-surface-900">Manage Cars</h1>
                <button onClick={openCreate} className="flex items-center gap-2 px-5 py-2.5 gradient-brand text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg transition-all">
                    <FiPlus /> Add Car
                </button>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setShowForm(false)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 animate-fade-in-up">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-lg font-semibold">{editingCar ? 'Edit Car' : 'Add New Car'}</h2>
                            <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-surface-100"><FiX /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    { name: 'name', label: 'Name', type: 'text' },
                                    { name: 'brand', label: 'Brand', type: 'text' },
                                    { name: 'model', label: 'Model', type: 'text' },
                                    { name: 'year', label: 'Year', type: 'number' },
                                    { name: 'price_per_day', label: 'Price/Day (₹)', type: 'number' },
                                    { name: 'seats', label: 'Seats', type: 'number' },
                                    { name: 'location', label: 'Location', type: 'text' },
                                    { name: 'latitude', label: 'Latitude', type: 'number', required: false },
                                    { name: 'longitude', label: 'Longitude', type: 'number', required: false },
                                ].map((f) => (
                                    <div key={f.name}>
                                        <label className="block text-xs font-medium text-surface-500 mb-1">{f.label}</label>
                                        <input
                                            type={f.type} required={f.required !== false}
                                            value={form[f.name]}
                                            onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                                            className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg focus:border-brand-500 outline-none"
                                            step={f.type === 'number' ? 'any' : undefined}
                                        />
                                    </div>
                                ))}
                                <div>
                                    <label className="block text-xs font-medium text-surface-500 mb-1">Fuel Type</label>
                                    <select value={form.fuel_type} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })} className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg outline-none bg-white">
                                        {['petrol', 'diesel', 'electric', 'hybrid'].map((ft) => <option key={ft} value={ft}>{ft}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-surface-500 mb-1">Transmission</label>
                                    <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })} className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg outline-none bg-white">
                                        {['manual', 'automatic'].map((t) => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-surface-500 mb-1">Description</label>
                                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2.5 text-sm border border-surface-200 rounded-lg outline-none resize-none" />
                            </div>
                            <label className="flex items-center gap-2 text-sm">
                                <input type="checkbox" checked={form.availability_status} onChange={(e) => setForm({ ...form, availability_status: e.target.checked })} className="w-4 h-4 rounded border-surface-300 text-brand-600" />
                                Available for booking
                            </label>
                            <button type="submit" disabled={saving} className="w-full py-3 gradient-brand text-white font-semibold rounded-xl shadow disabled:opacity-50">
                                {saving ? 'Saving...' : editingCar ? 'Update Car' : 'Create Car'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Cars Table */}
            {loading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />)}</div>
            ) : cars.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-surface-100">
                    <p className="text-surface-400">No cars found. Add your first car!</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-surface-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-surface-50 border-b border-surface-100">
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">Car</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden sm:table-cell">Price/Day</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden md:table-cell">Location</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">Status</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">Images</th>
                                    <th className="text-right px-4 py-3 font-semibold text-surface-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cars.map((car) => (
                                    <tr key={car.id} className="border-b border-surface-50 hover:bg-surface-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <img src={car.primary_image || '/placeholder-car.svg'} alt="" className="w-12 h-9 rounded-lg object-cover bg-surface-100" onError={(e) => { e.target.src = '/placeholder-car.svg'; }} />
                                                <div>
                                                    <p className="font-medium text-surface-800">{car.name}</p>
                                                    <p className="text-xs text-surface-400">{car.brand} • {car.year}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 hidden sm:table-cell font-medium">₹{Number(car.price_per_day).toLocaleString()}</td>
                                        <td className="px-4 py-3 hidden md:table-cell text-surface-500">{car.location}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${car.availability_status ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                {car.availability_status ? 'Available' : 'Unavailable'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <label className="flex items-center gap-1 text-xs text-brand-600 cursor-pointer hover:text-brand-700">
                                                <FiUpload />
                                                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => uploadImages(car.id, e.target.files)} />
                                                Upload
                                            </label>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <button onClick={() => openEdit(car)} className="p-2 rounded-lg text-surface-500 hover:bg-brand-50 hover:text-brand-600"><FiEdit2 /></button>
                                                <button onClick={() => deleteCar(car.id)} className="p-2 rounded-lg text-surface-500 hover:bg-red-50 hover:text-red-600"><FiTrash2 /></button>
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
