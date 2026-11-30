import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import type { Advert } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
function formatNGN(n: number) { return `₦${n.toLocaleString('en-NG')}`; }

const PLAN_LABELS: Record<string, string> = { '1month': '1 Mo', '6months': '6 Mo', '1year': '1 Yr' };

const STATUS_COLOR: Record<string, string> = {
  pending:  'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
  expired:  'bg-gray-100 text-gray-500',
};

export default function Adverts() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-adverts'],
    queryFn: () => api.get('/adverts?limit=100').then(r => r.data),
  });

  const adverts: Advert[] = data?.adverts ?? data ?? [];

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/adverts/${id}`, { status }).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-adverts'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/adverts/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-adverts'] }),
  });

  const counts = {
    total: adverts.length,
    pending: adverts.filter(a => a.status === 'pending').length,
    approved: adverts.filter(a => a.status === 'approved').length,
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Adverts</h1>
        <p className="text-sm text-gray-500 mt-1">Manage advertising campaigns</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Total', value: counts.total, color: 'text-gray-900' },
          { label: 'Pending', value: counts.pending, color: 'text-amber-600' },
          { label: 'Active', value: counts.approved, color: 'text-emerald-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 font-semibold mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse h-14 bg-gray-100 rounded-xl" />
            ))}
          </div>
        ) : adverts.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No adverts yet.</p>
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
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-gray-900 line-clamp-1">{a.businessName}</p>
                      <p className="text-xs text-gray-400">{a.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-gray-600 hidden sm:table-cell">
                      {PLAN_LABELS[a.plan] ?? a.plan}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono text-gray-600 hidden md:table-cell">
                      {formatNGN(a.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400 hidden md:table-cell">
                      {formatDate(a.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={a.status}
                        onChange={e => updateMutation.mutate({ id: a._id, status: e.target.value })}
                        className={`text-xs font-bold px-2.5 py-1 rounded-full border-0 cursor-pointer focus:outline-none ${STATUS_COLOR[a.status] ?? 'bg-gray-100 text-gray-500'}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="expired">Expired</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/adverts/${a._id}/messages`}
                          className="text-xs font-bold text-[#6C63FF] bg-[#6C63FF]/10 hover:bg-[#6C63FF]/20 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Messages
                        </Link>
                        <button
                          onClick={() => { if (confirm(`Delete advert from "${a.businessName}"?`)) deleteMutation.mutate(a._id); }}
                          className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Delete
                        </button>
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
