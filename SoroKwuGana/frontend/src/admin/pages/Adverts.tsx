import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { hasRole } from '../lib/roles';
import type { Advert } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
function formatNGN(n: number) { return `₦${n.toLocaleString('en-NG')}`; }

const PLAN_LABELS: Record<string, string> = { '1month': '1 Month', '6months': '6 Months', '1year': '1 Year' };

const STATUS_COLOR: Record<string, string> = {
  pending:  'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
  expired:  'bg-gray-100 text-gray-500',
};

interface EditModal {
  advert: Advert;
  status: string;
  adminNotes: string;
  startDate: string;
}

export default function Adverts() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const isSuperAdmin = hasRole(user?.role, 'SUPER_ADMIN');

  const [editModal, setEditModal] = useState<EditModal | null>(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-adverts', filterStatus],
    queryFn: () => api.get('/adverts', {
      params: { limit: 100, status: filterStatus !== 'all' ? filterStatus : undefined },
    }).then(r => r.data),
  });

  const adverts: Advert[] = (data?.adverts ?? []).filter((a: Advert) =>
    !search || a.businessName.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      api.patch(`/adverts/${id}`, payload).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-adverts'] });
      setEditModal(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/adverts/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-adverts'] }),
  });

  const counts = {
    total: data?.total ?? 0,
    pending: (data?.adverts ?? []).filter((a: Advert) => a.status === 'pending').length,
    approved: (data?.adverts ?? []).filter((a: Advert) => a.status === 'approved').length,
    rejected: (data?.adverts ?? []).filter((a: Advert) => a.status === 'rejected').length,
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Adverts</h1>
        <p className="text-sm text-gray-500 mt-1">Manage advertising campaigns</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total',    value: counts.total,    color: 'text-gray-900',    status: 'all' },
          { label: 'Pending',  value: counts.pending,  color: 'text-amber-600',   status: 'pending' },
          { label: 'Active',   value: counts.approved, color: 'text-emerald-600', status: 'approved' },
          { label: 'Rejected', value: counts.rejected, color: 'text-red-500',     status: 'rejected' },
        ].map(s => (
          <button key={s.label}
            onClick={() => setFilterStatus(s.status)}
            className={`bg-white rounded-2xl border p-4 text-center transition-all ${
              filterStatus === s.status ? 'border-[#6C63FF] shadow-sm' : 'border-gray-100 hover:border-gray-200'
            }`}>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 font-semibold mt-1">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search by business name or email…"
        className="w-full max-w-sm border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF] mb-5" />

      {/* Edit modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-black text-gray-900">Edit Advert</h2>
            <p className="text-sm text-gray-500">{editModal.advert.businessName}</p>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Status</label>
              <select value={editModal.status}
                onChange={e => setEditModal(m => m ? { ...m, status: e.target.value } : null)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            {editModal.status === 'approved' && (
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Start Date</label>
                <input type="date" value={editModal.startDate}
                  onChange={e => setEditModal(m => m ? { ...m, startDate: e.target.value } : null)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
              </div>
            )}

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Admin Notes (optional)</label>
              <textarea value={editModal.adminNotes}
                onChange={e => setEditModal(m => m ? { ...m, adminNotes: e.target.value } : null)}
                rows={3} placeholder="Internal notes about this advert…"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none" />
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={() => setEditModal(null)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm py-2.5 rounded-xl transition-colors">
                Cancel
              </button>
              <button
                onClick={() => updateMutation.mutate({
                  id: editModal.advert._id,
                  payload: {
                    status: editModal.status,
                    adminNotes: editModal.adminNotes,
                    startDate: editModal.startDate || undefined,
                  },
                })}
                disabled={updateMutation.isPending}
                className="flex-1 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm py-2.5 rounded-xl hover:opacity-90 disabled:opacity-60 transition-opacity">
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse h-14 bg-gray-100 rounded-xl" />
            ))}
          </div>
        ) : adverts.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No adverts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Business</th>
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden sm:table-cell">Plan</th>
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Amount</th>
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Date</th>
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {adverts.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900 line-clamp-1">{a.businessName}</p>
                      <p className="text-xs text-gray-400">{a.email}</p>
                      {a.phone && <p className="text-xs text-gray-400">{a.phone}</p>}
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">
                        {PLAN_LABELS[a.plan] ?? a.plan}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs font-mono font-bold text-gray-700 hidden md:table-cell">
                      {formatNGN(a.amount)}
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-400 hidden md:table-cell">
                      {formatDate(a.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-bold px-2.5 py-1.5 rounded-full capitalize ${STATUS_COLOR[a.status] ?? 'bg-gray-100 text-gray-500'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Messages */}
                        <Link to={`/admin/adverts/${a._id}/messages`}
                          className="text-xs font-bold text-[#6C63FF] bg-[#6C63FF]/10 hover:bg-[#6C63FF]/20 px-3 py-1.5 rounded-lg transition-colors">
                          💬 Chat
                        </Link>

                        {/* Edit — ADMIN + SUPER_ADMIN */}
                        <button
                          onClick={() => setEditModal({
                            advert: a,
                            status: a.status,
                            adminNotes: '',
                            startDate: a.startDate ? new Date(a.startDate).toISOString().split('T')[0] : '',
                          })}
                          className="text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors">
                          Edit
                        </button>

                        {/* Delete — SUPER_ADMIN only */}
                        {isSuperAdmin && (
                          <button
                            onClick={() => {
                              if (confirm(`Delete advert from "${a.businessName}"? This cannot be undone.`))
                                deleteMutation.mutate(a._id);
                            }}
                            className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
