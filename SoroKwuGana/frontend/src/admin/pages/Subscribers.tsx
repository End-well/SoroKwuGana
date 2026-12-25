import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { useSubscriberStats } from '../hooks/useStats';
import type { Subscriber } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Subscribers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-subscribers'],
    queryFn: () => api.get('/newsletter/subscribers').then(r => r.data), // correct endpoint
  });

  const { data: stats } = useSubscriberStats(); // hits /newsletter/stats → { total, active, inactive }

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/newsletter/subscribers/${id}`).then(r => r.data), // correct endpoint
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-subscribers'] }),
  });

  const subscribers: Subscriber[] = (data?.subscribers ?? data ?? []).filter((s: Subscriber) =>
    !search || s.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Subscribers</h1>
          <p className="text-sm text-gray-500 mt-1">{data?.total ?? subscribers.length} newsletter subscribers</p>
        </div>
      </div>

      {/* Stats pills */}
      {stats && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total ?? 0, color: 'text-gray-900' },
            { label: 'Active', value: stats.active ?? 0, color: 'text-emerald-600' },
            { label: 'Inactive', value: stats.inactive ?? 0, color: 'text-gray-400' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 font-semibold mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search */}
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search by email…"
        className="w-full max-w-sm border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF] mb-5"
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse h-10 bg-gray-100 rounded-xl" />
            ))}
          </div>
        ) : subscribers.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No subscribers found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Email</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden sm:table-cell">Subscribed</th>
                <th className="text-right px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {subscribers.map((s: Subscriber) => (
                <tr key={s._id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-gray-800">{s.email}</td>
                  <td className="px-5 py-3.5 text-xs text-gray-400 hidden sm:table-cell">{formatDate(s.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => { if (confirm(`Remove ${s.email}?`)) deleteMutation.mutate(s._id); }}
                      className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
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
