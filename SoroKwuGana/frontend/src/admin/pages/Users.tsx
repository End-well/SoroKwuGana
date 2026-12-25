import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { roleLabel, roleBadgeClass } from '../lib/roles';
import { useAuth } from '../context/AuthContext';
import type { AdminUser, Role } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Users() {
  const qc = useQueryClient();
  const { user: me } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'AUTHOR' as Role });
  const [formError, setFormError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/users').then(r => r.data),
  });
  const users: AdminUser[] = data?.users ?? data ?? [];

  const createMutation = useMutation({
    mutationFn: (payload: typeof form) => api.post('/users', payload).then(r => r.data), // /users not /auth/register
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      setShowForm(false);
      setForm({ name: '', email: '', password: '', role: 'AUTHOR' }); // AUTHOR not EDITOR
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } };
      setFormError(e?.response?.data?.message ?? 'Failed to create user.');
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) =>
      api.patch(`/users/${id}`, { role }).then(r => r.data), // PATCH /users/:id not /users/:id/role
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Users</h1>
          <p className="text-sm text-gray-500 mt-1">{users.length} team members</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setFormError(''); }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm"
        >
          + Add User
        </button>
      </div>

      {/* Add user modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-black text-gray-900">Add Team Member</h2>
            {[
              { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Jane Doe' },
              { name: 'email', label: 'Email', type: 'email', placeholder: 'jane@sorokwugana.com.ng' },
              { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 8 characters' },
            ].map(f => (
              <div key={f.name}>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
                <input
                  type={f.type}
                  value={(form as Record<string, string>)[f.name]}
                  onChange={e => setForm(ff => ({ ...ff, [f.name]: e.target.value }))}
                  required
                  placeholder={f.placeholder}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                />
              </div>
            ))}
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Role</label>
              <select
                value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value as Role }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              >
                <option value="AUTHOR">Author</option>
                <option value="ADMIN">Admin</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>
            </div>
            {formError && <p className="text-sm text-red-500">{formError}</p>}
            <div className="flex gap-2">
              <button onClick={() => setShowForm(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm py-2.5 rounded-xl transition-colors">
                Cancel
              </button>
              <button
                onClick={() => createMutation.mutate(form)}
                disabled={!form.name || !form.email || !form.password || createMutation.isPending}
                className="flex-1 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm py-2.5 rounded-xl hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {createMutation.isPending ? 'Creating…' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-50 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">User</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Role</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Joined</th>
                <th className="text-right px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D] flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-black text-xs">{u.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{u.name}</p>
                        <p className="text-xs text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={u.role}
                      disabled={u._id === me?._id}
                      onChange={e => updateRoleMutation.mutate({ id: u._id, role: e.target.value as Role })}
                      className={`text-xs font-bold px-2.5 py-1 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#6C63FF] ${roleBadgeClass(u.role)}`}
                    >
                      <option value="AUTHOR">Author</option>
                      <option value="ADMIN">Admin</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </select>
                    {u._id === me?._id && <span className="ml-2 text-xs text-gray-400">(you)</span>}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-400 hidden md:table-cell">
                    {formatDate(u.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {u._id !== me?._id && (
                      <button
                        onClick={() => { if (confirm(`Delete ${u.name}?`)) deleteMutation.mutate(u._id); }}
                        className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
