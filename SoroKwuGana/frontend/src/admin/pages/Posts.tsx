import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type { Post } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Posts() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(params.get('status') ?? 'all');
  const category = params.get('category') ?? '';

  const { data, isLoading } = useQuery({
    queryKey: ['admin-posts', search, status, category],
    queryFn: () => api.get('/admin/posts', {   // admin route shows all posts including drafts
      params: {
        search: search || undefined,
        status: status !== 'all' ? status : undefined,
        category: category || undefined,
        limit: 50,
      },
    }).then(r => r.data),
  });

  const posts: Post[] = data?.posts ?? [];

  const toggleMutation = useMutation({
    mutationFn: (post: Post) =>
      api.patch(`/posts/${post._id}`, { published: !post.published }).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-posts'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/posts/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-posts'] }),
  });

  const handleDelete = (p: Post) => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    deleteMutation.mutate(p._id);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">
            {category ? `Posts — ${category}` : 'All Posts'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{data?.total ?? posts.length} articles</p>
        </div>
        <Link
          to="/admin/posts/new"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm"
        >
          + New Post
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search posts…"
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
        />
        <div className="flex gap-2">
          {['all', 'published', 'draft'].map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors capitalize ${
                status === s
                  ? 'bg-[#6C63FF] text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-100 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-50 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📝</p>
            <p className="text-lg font-black text-gray-500">No posts found</p>
            <Link to="/admin/posts/new" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#6C63FF] hover:underline">
              + Write your first post
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Post</th>
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden sm:table-cell">Category</th>
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Date</th>
                  <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {posts.map(post => (
                  <tr key={post._id} className="hover:bg-gray-50/70 transition-colors group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100">
                          {post.coverImage ? (
                            <img src={post.coverImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-purple-300 text-lg">📰</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/admin/posts/${post._id}/edit`}
                            className="font-semibold text-gray-900 hover:text-[#6C63FF] transition-colors line-clamp-1 block"
                          >
                            {post.title}
                          </Link>
                          {post.author?.name && (
                            <p className="text-xs text-gray-400 mt-0.5">{post.author.name}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell">
                      <span className="text-xs font-semibold text-gray-500">
                        {post.category?.name ?? '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400 hidden md:table-cell">
                      {formatDate(post.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => toggleMutation.mutate(post)}
                        className={`text-xs font-bold px-2.5 py-1 rounded-full transition-colors ${
                          post.published
                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                        }`}
                      >
                        {post.published ? 'Live' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/posts/${post._id}/edit`}
                          className="text-xs font-bold text-[#6C63FF] bg-[#6C63FF]/10 hover:bg-[#6C63FF]/20 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(post)}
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
