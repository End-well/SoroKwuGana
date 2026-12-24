import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type { Category } from '../types';

function slugify(t: string) {
  return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const ICONS = [
  '🎬', '📺', '🎵', '⭐', '👗', '💄', '💪', '✈️', '🍲', '📰',
  '🎭', '🏆', '🎮', '🏀', '⚽', '🏛️', '💼', '🎓', '🌍', '💡',
  '🎨', '📸', '🎤', '🎸', '🛍️', '🏠', '💰', '🌟', '🔥', '💬',
];

export default function Categories() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', slug: '', parent: '', icon: '', description: '' });
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
  });
  const categories: Category[] = data?.categories ?? data ?? [];

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Category>) =>
      editing
        ? api.patch(`/categories/${editing._id}`, payload).then(r => r.data)  // PATCH not PUT
        : api.post('/categories', payload).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'categories'] });
      qc.invalidateQueries({ queryKey: ['nav-categories'] });
      setShowForm(false); setEditing(null);
      setForm({ name: '', slug: '', parent: '', icon: '', description: '' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/categories/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'categories'] }),
  });

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({ name: c.name, slug: c.slug, parent: c.parent ?? '', icon: c.icon ?? '', description: c.description ?? '' });
    setShowForm(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(f => {
      const updated = { ...f, [name]: value };
      if (name === 'name' && !editing) updated.slug = slugify(value);
      return updated;
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">{categories.length} categories</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm({ name: '', slug: '', parent: '', icon: '', description: '' }); setShowForm(true); }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm"
        >
          + Add Category
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-black text-gray-900">{editing ? 'Edit Category' : 'New Category'}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                  placeholder="Movies" />
              </div>
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Slug</label>
                <input name="slug" value={form.slug} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                  placeholder="movies" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Parent Group</label>
                <select name="parent" value={form.parent} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                  <option value="">None (top-level)</option>
                  <option value="entertainment">Entertainment</option>
                  <option value="lifestyle">Lifestyle</option>
                </select>
                <input name="parent" value={form.parent} onChange={handleChange}
                  placeholder="Or type custom group name…"
                  className="mt-2 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
              </div>
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Icon</label>
                <div className="flex gap-1 flex-wrap">
                  {ICONS.map(i => (
                    <button key={i} type="button" onClick={() => setForm(f => ({ ...f, icon: i }))}
                      className={`w-8 h-8 rounded-lg text-sm transition-all ${form.icon === i ? 'ring-2 ring-[#6C63FF] scale-110' : 'hover:bg-gray-100'}`}>
                      {i}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none"
                placeholder="Brief description…" />
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={() => { setShowForm(false); setEditing(null); }}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm py-2.5 rounded-xl transition-colors">
                Cancel
              </button>
              <button
                onClick={() => saveMutation.mutate({ name: form.name, slug: form.slug, parent: form.parent || undefined, icon: form.icon, description: form.description })}
                disabled={!form.name || saveMutation.isPending}
                className="flex-1 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm py-2.5 rounded-xl hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {saveMutation.isPending ? 'Saving…' : 'Save'}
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
              <div key={i} className="animate-pulse h-10 bg-gray-100 rounded-xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No categories yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Category</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden sm:table-cell">Slug</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Parent</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Posts</th>
                <th className="text-right px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map(cat => (
                <tr key={cat._id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{cat.icon ?? '📁'}</span>
                      <span className="font-semibold text-gray-900">{cat.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-mono text-gray-500 hidden sm:table-cell">{cat.slug}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      cat.parent === 'entertainment' ? 'bg-violet-100 text-violet-700' :
                      cat.parent === 'lifestyle'      ? 'bg-emerald-100 text-emerald-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {cat.parent ?? 'top'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-mono text-gray-500 hidden md:table-cell">
                    {cat._count?.posts ?? 0}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(cat)}
                        className="text-xs font-bold text-[#6C63FF] bg-[#6C63FF]/10 hover:bg-[#6C63FF]/20 px-3 py-1.5 rounded-lg transition-colors">
                        Edit
                      </button>
                      <button
                        onClick={() => { if (confirm(`Delete "${cat.name}"?`)) deleteMutation.mutate(cat._id); }}
                        className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                        Delete
                      </button>
                    </div>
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
