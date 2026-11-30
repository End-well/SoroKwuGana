import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type { Comment } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Comments() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-comments', tab],
    queryFn: () => api.get('/comments', { params: { status: tab !== 'all' ? tab : undefined, limit: 100, adminView: true } }).then(r => r.data),
  });

  const comments: Comment[] = data?.comments ?? [];

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/comments/${id}`, { status }).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-comments'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/comments/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-comments'] }),
  });

  const counts = {
    all: data?.total ?? comments.length,
    pending: comments.filter(c => c.status === 'pending').length,
    approved: comments.filter(c => c.status === 'approved').length,
    rejected: comments.filter(c => c.status === 'rejected').length,
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Comments</h1>
        <p className="text-sm text-gray-500 mt-1">Moderate reader comments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {(['all', 'pending', 'approved', 'rejected'] as const).map(s => (
          <button
            key={s}
            onClick={() => setTab(s)}
            className={`rounded-2xl p-4 text-left transition-all border ${
              tab === s ? 'border-[#6C63FF] bg-[#6C63FF]/5 shadow-sm' : 'border-gray-100 bg-white hover:border-gray-200'
            }`}
          >
            <p className={`text-2xl font-black ${
              s === 'pending' ? 'text-amber-600' :
              s === 'approved' ? 'text-emerald-600' :
              s === 'rejected' ? 'text-red-500' :
              'text-gray-900'
            }`}>{counts[s]}</p>
            <p className="text-xs font-semibold text-gray-500 capitalize mt-1">{s}</p>
          </button>
        ))}
      </div>

      {/* Comment grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-100 p-5 h-32" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-center text-gray-400 py-16">No comments in this category.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {comments.map(c => {
            const post = typeof c.post === 'string' ? null : c.post;
            return (
              <div key={c._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-gray-900">{c.author}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(c.createdAt)}</p>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-1 rounded-full capitalize flex-shrink-0 ${
                    c.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                    c.status === 'pending'  ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-600'
                  }`}>{c.status}</span>
                </div>

                {c.rating && (
                  <p className="text-amber-400 text-sm">{'★'.repeat(c.rating)}{'☆'.repeat(5 - c.rating)}</p>
                )}

                <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 flex-1">{c.content}</p>

                {post && (
                  <p className="text-xs text-gray-400 italic line-clamp-1">on: {post.title}</p>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-1 border-t border-gray-50">
                  {c.status !== 'approved' && (
                    <button
                      onClick={() => updateMutation.mutate({ id: c._id, status: 'approved' })}
                      className="flex-1 text-xs font-bold bg-emerald-100 text-emerald-700 hover:bg-emerald-200 py-1.5 rounded-lg transition-colors"
                    >
                      Approve
                    </button>
                  )}
                  {c.status !== 'rejected' && (
                    <button
                      onClick={() => updateMutation.mutate({ id: c._id, status: 'rejected' })}
                      className="flex-1 text-xs font-bold bg-amber-100 text-amber-700 hover:bg-amber-200 py-1.5 rounded-lg transition-colors"
                    >
                      Reject
                    </button>
                  )}
                  <button
                    onClick={() => { if (confirm('Delete comment?')) deleteMutation.mutate(c._id); }}
                    className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
