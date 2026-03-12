import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/auth/users/').then((res) => setUsers(res.data.results || res.data))
            .catch(() => { }).finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold text-surface-900 mb-6">Users</h1>

            {loading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-white rounded-xl animate-pulse" />)}</div>
            ) : users.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-surface-100">
                    <p className="text-surface-400">No users found.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-surface-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-surface-50 border-b border-surface-100">
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">User</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden sm:table-cell">Email</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden md:table-cell">Phone</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600">Role</th>
                                    <th className="text-left px-4 py-3 font-semibold text-surface-600 hidden sm:table-cell">Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u.id} className="border-b border-surface-50 hover:bg-surface-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full gradient-brand flex items-center justify-center text-white text-sm font-semibold shrink-0">
                                                    {u.first_name?.[0] || u.email?.[0]?.toUpperCase() || 'U'}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-surface-800">{u.first_name} {u.last_name}</p>
                                                    <p className="text-xs text-surface-400 sm:hidden">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-surface-600 hidden sm:table-cell">{u.email}</td>
                                        <td className="px-4 py-3 text-surface-500 hidden md:table-cell">{u.phone || '—'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${u.role === 'admin' ? 'bg-purple-50 text-purple-600' : 'bg-surface-100 text-surface-600'
                                                }`}>
                                                {u.role || 'customer'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-surface-500 hidden sm:table-cell text-xs">
                                            {new Date(u.date_joined).toLocaleDateString()}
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
