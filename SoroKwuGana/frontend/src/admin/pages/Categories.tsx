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
  '📱', '🎉', '🧴', '🍕', '🚀', '🎯', '💃', '🕺', '🎪', '🌺',
];

interface FormState {
  name: string;
  slug: string;
  parent: string;  // empty = top-level/parent; value = sub-category
  icon: string;
  description: string;
  isParent: boolean; // true = creating a new parent group
}

export default function Categories() {
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>({
    name: '', slug: '', parent: '', icon: '', description: '', isParent: false,
  });
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'parents' | 'subs'>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
  });

  const allCategories: Category[] = Array.isArray(data) ? data : (data?.categories ?? data ?? []);

  // Separate parent groups from subcategories
  const parentGroups = allCategories.filter(c => !c.parent || c.parent === '');
  const subCategories = allCategories.filter(c => c.parent && c.parent !== '');

  // Get unique parent names (including built-in ones)
  const parentNames = [
    ...new Set([
      'entertainment',
      'lifestyle',
      ...parentGroups.map(p => p.slug),
      ...subCategories.map(c => c.parent!).filter(Boolean),
    ]),
  ].sort();

  const displayCategories = activeTab === 'parents'
    ? parentGroups
    : activeTab === 'subs'
    ? subCategories
    : allCategories;

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Category>) =>
      editing
        ? api.patch(`/categories/${editing._id}`, payload).then(r => r.data)
        : api.post('/categories', payload).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'categories'] });
      qc.invalidateQueries({ queryKey: ['nav-categories'] });
      setShowForm(false);
      setEditing(null);
      setForm({ name: '', slug: '', parent: '', icon: '', description: '', isParent: false });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/categories/${id}`).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'categories'] });
      qc.invalidateQueries({ queryKey: ['nav-categories'] });
    },
  });

  const openNew = (isParent: boolean) => {
    setEditing(null);
    setForm({ name: '', slug: '', parent: '', icon: '', description: '', isParent });
    setShowForm(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({
      name: c.name,
      slug: c.slug,
      parent: c.parent ?? '',
      icon: c.icon ?? '',
      description: c.description ?? '',
      isParent: !c.parent,
    });
    setShowForm(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm(f => {
      const updated = { ...f, [name]: value };
      if (name === 'name' && !editing) updated.slug = slugify(value);
      return updated;
    });
  };

  const handleSave = () => {
    const payload: Partial<Category> = {
      name: form.name,
      slug: form.slug,
      icon: form.icon || undefined,
      description: form.description || undefined,
      // parent is empty for parent categories, set for subs
      parent: form.isParent ? undefined : (form.parent || undefined),
    };
    saveMutation.mutate(payload);
  };

  // Group sub-categories by parent for display
  const groupedSubs: Record<string, Category[]> = {};
  subCategories.forEach(c => {
    const key = c.parent ?? 'other';
    if (!groupedSubs[key]) groupedSubs[key] = [];
    groupedSubs[key].push(c);
  });

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            {parentGroups.length} parent groups · {subCategories.length} subcategories
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openNew(true)}
            className="inline-flex items-center gap-2 bg-gray-900 text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition-colors">
            + Parent Group
          </button>
          <button onClick={() => openNew(false)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm">
            + Subcategory
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'parents', 'subs'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-colors capitalize ${
              activeTab === t
                ? 'bg-[#6C63FF] text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
            }`}>
            {t === 'parents' ? 'Parent Groups' : t === 'subs' ? 'Subcategories' : 'All'}
          </button>
        ))}
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto">

            {/* Modal title */}
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                form.isParent ? 'bg-gray-900' : 'bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D]'
              }`}>
                <span className="text-white text-lg">{form.isParent ? '📂' : '🏷️'}</span>
              </div>
              <div>
                <h2 className="text-lg font-black text-gray-900">
                  {editing ? 'Edit' : 'New'} {form.isParent ? 'Parent Group' : 'Subcategory'}
                </h2>
                <p className="text-xs text-gray-400">
                  {form.isParent
                    ? 'A parent group organises subcategories (e.g. Entertainment, Lifestyle)'
                    : 'A subcategory belongs to a parent group'}
                </p>
              </div>
            </div>

            {/* Toggle parent/sub */}
            {!editing && (
              <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                <button onClick={() => setForm(f => ({ ...f, isParent: false, parent: '' }))}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                    !form.isParent ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'
                  }`}>
                  🏷️ Subcategory
                </button>
                <button onClick={() => setForm(f => ({ ...f, isParent: true, parent: '' }))}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                    form.isParent ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'
                  }`}>
                  📂 Parent Group
                </button>
              </div>
            )}

            {/* Name + Slug */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                  placeholder={form.isParent ? 'e.g. Sports' : 'e.g. Football'} />
              </div>
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Slug</label>
                <input name="slug" value={form.slug} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                  placeholder="auto-generated" />
              </div>
            </div>

            {/* Parent selector — only for subcategories */}
            {!form.isParent && (
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">
                  Parent Group *
                </label>
                <select name="parent" value={form.parent} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                  <option value="">Select parent group…</option>
                  {/* Built-in groups */}
                  <optgroup label="Built-in Groups">
                    <option value="entertainment">Entertainment</option>
                    <option value="lifestyle">Lifestyle</option>
                  </optgroup>
                  {/* Custom parent groups */}
                  {parentGroups.length > 0 && (
                    <optgroup label="Custom Groups">
                      {parentGroups.map(p => (
                        <option key={p._id} value={p.slug}>{p.name}</option>
                      ))}
                    </optgroup>
                  )}
                </select>
                {!form.parent && (
                  <p className="text-xs text-amber-600 mt-1">
                    ⚠️ Select a parent group or create one first
                  </p>
                )}
              </div>
            )}

            {/* Icon picker */}
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">
                Icon {form.icon && <span className="ml-2 text-base">{form.icon}</span>}
              </label>
              <div className="flex gap-1 flex-wrap max-h-24 overflow-y-auto p-1 border border-gray-100 rounded-xl">
                {ICONS.map(i => (
                  <button key={i} type="button" onClick={() => setForm(f => ({ ...f, icon: i }))}
                    className={`w-9 h-9 rounded-lg text-lg transition-all hover:bg-gray-100 ${
                      form.icon === i ? 'ring-2 ring-[#6C63FF] bg-[#6C63FF]/10 scale-110' : ''
                    }`}>
                    {i}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none"
                placeholder="Brief description shown on the category page…" />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <button onClick={() => { setShowForm(false); setEditing(null); }}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm py-2.5 rounded-xl transition-colors">
                Cancel
              </button>
              <button onClick={handleSave}
                disabled={!form.name || (!form.isParent && !form.parent) || saveMutation.isPending}
                className="flex-1 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity">
                {saveMutation.isPending ? 'Saving…' : `Save ${form.isParent ? 'Group' : 'Category'}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Categories display */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse h-14 bg-gray-100 rounded-xl" />
          ))}
        </div>
      ) : activeTab === 'all' ? (
        /* Grouped view — parent groups with their subs */
        <div className="space-y-6">
          {/* Built-in groups */}
          {(['entertainment', 'lifestyle'] as const).map(group => {
            const subs = subCategories.filter(c => c.parent === group);
            if (subs.length === 0) return null;
            return (
              <GroupCard key={group} groupName={group} subs={subs}
                onEdit={openEdit}
                onDelete={id => { if (confirm('Delete this category?')) deleteMutation.mutate(id); }} />
            );
          })}

          {/* Custom parent groups */}
          {parentGroups.map(parent => {
            const subs = subCategories.filter(c => c.parent === parent.slug);
            return (
              <div key={parent._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Parent header */}
                <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-gray-900 to-gray-800 border-b border-gray-700">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{parent.icon ?? '📂'}</span>
                    <div>
                      <span className="font-black text-white">{parent.name}</span>
                      <span className="text-xs text-white/40 ml-2 font-mono">/{parent.slug}</span>
                    </div>
                    <span className="text-xs bg-white/10 text-white/60 px-2 py-0.5 rounded-full">
                      Parent Group · {subs.length} subs
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(parent)}
                      className="text-xs font-bold text-white/70 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors">
                      Edit
                    </button>
                    <button onClick={() => { if (confirm(`Delete parent "${parent.name}"? Subcategories will become orphaned.`)) deleteMutation.mutate(parent._id); }}
                      className="text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors">
                      Delete
                    </button>
                  </div>
                </div>

                {/* Subcategories */}
                {subs.length > 0 ? (
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-gray-50">
                      {subs.map(sub => (
                        <SubRow key={sub._id} cat={sub}
                          onEdit={() => openEdit(sub)}
                          onDelete={() => { if (confirm(`Delete "${sub.name}"?`)) deleteMutation.mutate(sub._id); }} />
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-center text-gray-400 text-sm py-4">
                    No subcategories yet —{' '}
                    <button onClick={() => { openNew(false); setForm(f => ({ ...f, parent: parent.slug })); }}
                      className="text-[#6C63FF] hover:underline">
                      add one
                    </button>
                  </p>
                )}
              </div>
            );
          })}

          {/* Orphan subcategories (parent not found) */}
          {(() => {
            const orphans = subCategories.filter(c =>
              c.parent !== 'entertainment' &&
              c.parent !== 'lifestyle' &&
              !parentGroups.find(p => p.slug === c.parent)
            );
            if (orphans.length === 0) return null;
            return (
              <GroupCard key="orphans" groupName="Other / Uncategorised" subs={orphans}
                onEdit={openEdit}
                onDelete={id => { if (confirm('Delete this category?')) deleteMutation.mutate(id); }} />
            );
          })()}
        </div>
      ) : (
        /* Flat table view for subs or parents tab */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {displayCategories.length === 0 ? (
            <p className="text-center text-gray-400 py-16">No categories here yet.</p>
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
                {displayCategories.map(cat => (
                  <SubRow key={cat._id} cat={cat}
                    onEdit={() => openEdit(cat)}
                    onDelete={() => { if (confirm(`Delete "${cat.name}"?`)) deleteMutation.mutate(cat._id); }}
                    showParent />
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

// ── Helper components ─────────────────────────────────────────────────────────

function GroupCard({ groupName, subs, onEdit, onDelete }: {
  groupName: string;
  subs: Category[];
  onEdit: (c: Category) => void;
  onDelete: (id: string) => void;
}) {
  const isEnt = groupName === 'entertainment';
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className={`flex items-center justify-between px-5 py-3.5 border-b ${
        isEnt ? 'bg-violet-50 border-violet-100' : 'bg-emerald-50 border-emerald-100'
      }`}>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-black uppercase tracking-widest ${
            isEnt ? 'text-violet-600' : 'text-emerald-600'
          }`}>{groupName}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
            isEnt ? 'bg-violet-100 text-violet-500' : 'bg-emerald-100 text-emerald-500'
          }`}>Built-in · {subs.length} subs</span>
        </div>
      </div>
      <table className="w-full text-sm">
        <tbody className="divide-y divide-gray-50">
          {subs.map(sub => (
            <SubRow key={sub._id} cat={sub}
              onEdit={() => onEdit(sub)}
              onDelete={() => onDelete(sub._id)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SubRow({ cat, onEdit, onDelete, showParent = false }: {
  cat: Category;
  onEdit: () => void;
  onDelete: () => void;
  showParent?: boolean;
}) {
  return (
    <tr className="hover:bg-gray-50/70 transition-colors">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="text-xl w-7 text-center flex-shrink-0">{cat.icon ?? '📁'}</span>
          <span className="font-semibold text-gray-900">{cat.name}</span>
        </div>
      </td>
      <td className="px-5 py-3.5 text-xs font-mono text-gray-400 hidden sm:table-cell">
        {cat.slug}
      </td>
      {showParent && (
        <td className="px-5 py-3.5 hidden md:table-cell">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            cat.parent === 'entertainment' ? 'bg-violet-100 text-violet-700' :
            cat.parent === 'lifestyle'      ? 'bg-emerald-100 text-emerald-700' :
            cat.parent                      ? 'bg-sky-100 text-sky-700' :
            'bg-gray-100 text-gray-500'
          }`}>
            {cat.parent ?? 'top-level'}
          </span>
        </td>
      )}
      <td className="px-5 py-3.5 text-xs font-mono text-gray-400 hidden md:table-cell">
        {cat._count?.posts ?? 0} posts
      </td>
      <td className="px-5 py-3.5 text-right">
        <div className="flex items-center justify-end gap-2">
          <button onClick={onEdit}
            className="text-xs font-bold text-[#6C63FF] bg-[#6C63FF]/10 hover:bg-[#6C63FF]/20 px-3 py-1.5 rounded-lg transition-colors">
            Edit
          </button>
          <button onClick={onDelete}
            className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
