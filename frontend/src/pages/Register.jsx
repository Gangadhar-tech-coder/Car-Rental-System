import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCar } from 'react-icons/fa';
import { FiUser, FiMail, FiLock, FiPhone, FiCreditCard, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const Field = ({ icon: Icon, label, name, type = 'text', placeholder, required = true, value, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">{label}</label>
        <div className="relative">
            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
            <input
                type={type}
                name={name}
                required={required}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full pl-10 pr-4 py-3 text-sm border border-surface-200 rounded-xl focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
            />
        </div>
    </div>
);

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        username: '', email: '', first_name: '', last_name: '',
        phone: '', driving_license: '', password: '', password2: '',
    });

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.password2) {
            return toast.error('Passwords do not match');
        }
        setLoading(true);
        try {
            await register(form);
            toast.success('Account created successfully!');
            navigate('/');
        } catch (err) {
            const data = err.response?.data;
            if (data) {
                const msg = typeof data === 'string' ? data : Object.values(data).flat().join('. ');
                toast.error(msg);
            } else {
                toast.error('Registration failed');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-lg">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 mb-4">
                        <div className="w-11 h-11 rounded-xl gradient-brand flex items-center justify-center shadow-lg">
                            <FaCar className="text-white text-xl" />
                        </div>
                    </Link>
                    <h1 className="text-2xl font-bold text-surface-900">Create your account</h1>
                    <p className="text-surface-500 mt-1">Join DriveEase and start your journey</p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-2xl border border-surface-100 shadow-sm p-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field icon={FiUser} label="First Name" name="first_name" placeholder="John" value={form.first_name} onChange={handleChange} />
                            <Field icon={FiUser} label="Last Name" name="last_name" placeholder="Doe" value={form.last_name} onChange={handleChange} />
                        </div>
                        <Field icon={FiUser} label="Username" name="username" placeholder="johndoe" value={form.username} onChange={handleChange} />
                        <Field icon={FiMail} label="Email" name="email" type="email" placeholder="you@email.com" value={form.email} onChange={handleChange} />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field icon={FiPhone} label="Phone" name="phone" placeholder="+91 98765 43210" required={false} value={form.phone} onChange={handleChange} />
                            <Field icon={FiCreditCard} label="Driving License" name="driving_license" placeholder="DL-12345" required={false} value={form.driving_license} onChange={handleChange} />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-surface-700 mb-1.5">Password</label>
                            <div className="relative">
                                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    name="password"
                                    required
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-10 py-3 text-sm border border-surface-200 rounded-xl focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(!showPass)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600"
                                >
                                    {showPass ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>
                        </div>

                        <Field icon={FiLock} label="Confirm Password" name="password2" type="password" placeholder="••••••••" value={form.password2} onChange={handleChange} />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 gradient-brand text-white font-semibold rounded-xl shadow-md hover:shadow-lg hover:scale-[1.01] disabled:opacity-50 transition-all"
                        >
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-surface-500 mt-6">
                        Already have an account?{' '}
                        <Link to="/login" className="text-brand-600 font-semibold hover:text-brand-700">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
