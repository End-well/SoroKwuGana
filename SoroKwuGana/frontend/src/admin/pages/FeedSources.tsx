import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';

interface FeedSource {
  _id: string;
  name: string;
  url: string;
  category: { _id: string; name: string } | string;
  autoDraft: boolean;
  active: boolean;
  lastChecked?: string;
  postsCreated: number;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
}

// ── Verified working Nigerian/African RSS feeds ───────────────────────────────
const POPULAR_FEEDS = [
  // ── Major Nigerian News ────────────────────────────────────────────────────
  { group: '📰 Nigerian News', name: 'Legit.ng',             url: 'https://www.legit.ng/rss/all.rss' },
  { group: '📰 Nigerian News', name: 'The Punch',            url: 'https://rss.punchng.com/v1/category/latest_news' },
  { group: '📰 Nigerian News', name: 'Vanguard Nigeria',     url: 'https://www.vanguardngr.com/feed' },
  { group: '📰 Nigerian News', name: 'The Cable',            url: 'https://www.thecable.ng/feed' },
  { group: '📰 Nigerian News', name: 'Premium Times',        url: 'https://www.premiumtimesng.com/feed' },
  { group: '📰 Nigerian News', name: 'Information Nigeria',  url: 'https://www.informationng.com/feed' },
  { group: '📰 Nigerian News', name: 'Today.ng',             url: 'https://www.today.ng/feed' },
  { group: '📰 Nigerian News', name: 'Naija News',           url: 'https://www.naijanews.com/feed' },

  // ── Entertainment & Celebrity ──────────────────────────────────────────────
  { group: '⭐ Entertainment', name: 'BellaNaija',           url: 'https://www.bellanaija.com/feed' },
  { group: '⭐ Entertainment', name: 'Linda Ikeji Blog',     url: 'https://www.lindaikejisblog.com/feeds/posts/default' },
  { group: '⭐ Entertainment', name: 'Pulse Nigeria',        url: 'https://www.pulse.ng/rss' },
  { group: '⭐ Entertainment', name: 'YabaLeftOnline',       url: 'https://www.yabaleftonline.ng/feed' },
  { group: '⭐ Entertainment', name: 'Kemi Filani Blog',     url: 'https://www.kemifilani.ng/feed' },
  { group: '⭐ Entertainment', name: 'Stella Dimoko Korkus', url: 'https://www.stelladimokokorkus.com/feeds/posts/default' },
  { group: '⭐ Entertainment', name: 'SDK Blog',             url: 'https://sdk.com.ng/feed' },
  { group: '⭐ Entertainment', name: 'Zikoko',               url: 'https://www.zikoko.com/feed' },
  { group: '⭐ Entertainment', name: 'Instablog9ja',         url: 'https://www.instablog9ja.com/feed' },

  // ── Music ──────────────────────────────────────────────────────────────────
  { group: '🎵 Music',          name: 'NotJustOk',           url: 'https://notjustok.com/feed' },
  { group: '🎵 Music',          name: 'Tooxclusive',         url: 'https://www.tooxclusive.com/feed' },
  { group: '🎵 Music',          name: 'Naijaloaded',         url: 'https://naijaloaded.com.ng/feed' },

  // ── Pan-African / International ────────────────────────────────────────────
  { group: '🌍 Africa',         name: 'The Africa Report',   url: 'https://www.theafricareport.com/feed' },
  { group: '🌍 Africa',         name: 'African Arguments',   url: 'https://africanarguments.org/feed' },
  { group: '🌍 Africa',         name: 'BBC Africa',          url: 'https://feeds.bbci.co.uk/africa/rss.xml' },
  { group: '🌍 Africa',         name: 'BBC Pidgin',          url: 'https://feeds.bbci.co.uk/pidgin/rss.xml' },
  { group: '🌍 Africa',         name: 'DW Africa (English)', url: 'https://rss.dw.com/xml/rss-en-africa' },
  { group: '🌍 Africa',         name: 'AllAfrica Nigeria',   url: 'https://allafrica.com/tools/headlines/rdf/nigeria/all.rdf' },

  // ── Tech ───────────────────────────────────────────────────────────────────
  { group: '💻 Tech',           name: 'TechCabal',           url: 'https://techcabal.com/feed' },
  { group: '💻 Tech',           name: 'Techpoint Africa',    url: 'https://techpoint.africa/feed' },

  // ── Culture — Hausa ───────────────────────────────────────────────────────
  { group: '🏛️ Culture',        name: 'BBC Hausa',           url: 'https://www.bbc.com/hausa/index.xml' },
  { group: '🏛️ Culture',        name: 'DW Hausa',            url: 'https://rss.dw.com/xml/rss-sw-news' },
  { group: '🏛️ Culture',        name: 'Hausa Online',        url: 'https://hausaonline.wordpress.com/feed' },

  // ── Culture — Yoruba ──────────────────────────────────────────────────────
  { group: '🏛️ Culture',        name: 'BBC Yoruba',          url: 'https://feeds.bbci.co.uk/yoruba/rss.xml' },

  // ── Culture — Igbo ────────────────────────────────────────────────────────
  { group: '🏛️ Culture',        name: 'BBC Igbo',            url: 'https://feeds.bbci.co.uk/igbo/rss.xml' },
];

export default function FeedSources() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [running, setRunning] = useState(false);
  const [runMsg, setRunMsg] = useState('');
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '', url: '', autoDraft: true, active: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['feed-sources'],
    queryFn: () => api.get('/feeds').then(r => r.data),
  });

  const { data: catData } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
  });

  const feeds: FeedSource[] = data?.feeds ?? [];
  const categories: Category[] = Array.isArray(catData) ? catData : (catData?.categories ?? []);

  const resetForm = () => {
    setForm({ name: '', url: '', autoDraft: true, active: true });
    setSelectedCats([]);
    setShowForm(false);
  };

  // Toggle a category on/off
  const toggleCat = (id: string) => {
    setSelectedCats(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  // Select all categories
  const selectAll = () => setSelectedCats(categories.map(c => c._id));
  const clearAll  = () => setSelectedCats([]);

  const createMutation = useMutation({
    mutationFn: () => {
      // Create one feed per selected category
      const promises = selectedCats.map(catId =>
        api.post('/feeds', { ...form, category: catId }).then(r => r.data)
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feed-sources'] });
      resetForm();
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      api.patch(`/feeds/${id}`, { active }).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feed-sources'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/feeds/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feed-sources'] }),
  });

  const handleRunNow = async () => {
    setRunning(true); setRunMsg('');
    try {
      const { data } = await api.post('/feeds/run');
      setRunMsg(data.message);
      qc.invalidateQueries({ queryKey: ['feed-sources'] });
      qc.invalidateQueries({ queryKey: ['admin-posts'] });
    } catch {
      setRunMsg('Failed to run aggregator.');
    } finally { setRunning(false); }
  };

  const fillFromPopular = (feed: typeof POPULAR_FEEDS[0]) => {
    setForm(f => ({ ...f, name: feed.name, url: feed.url }));
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Feed Sources</h1>
          <p className="text-sm text-gray-500 mt-1">Auto-import articles from other blogs as drafts</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleRunNow} disabled={running}
            className="inline-flex items-center gap-2 bg-gray-900 text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 disabled:opacity-50 transition-colors">
            {running ? '⏳ Running…' : '▶ Run Now'}
          </button>
          <button onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm">
            + Add Feed
          </button>
        </div>
      </div>

      {runMsg && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm font-semibold text-emerald-700">
          ✅ {runMsg}
        </div>
      )}

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
        <p className="text-sm text-blue-800 font-semibold mb-1">📡 How it works</p>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Every hour the system checks all active feeds for new articles</li>
          <li>• New articles are saved as <strong>Drafts</strong> for you to review</li>
          <li>• Each post includes the original source link and attribution</li>
          <li>• Click "Run Now" to fetch articles immediately</li>
        </ul>
      </div>

      {/* Add feed modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg space-y-5 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-black text-gray-900">Add Feed Source</h2>

            {/* Quick select popular feeds */}
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-2">
                Quick Select Nigerian/African News Sources
              </label>
              {/* Group feeds by category */}
              {Array.from(new Set(POPULAR_FEEDS.map(f => f.group))).map(group => (
                <div key={group} className="mb-3">
                  <p className="text-xs font-bold text-gray-400 mb-1.5">{group}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_FEEDS.filter(f => f.group === group).map(f => (
                      <button key={f.url} type="button"
                        onClick={() => fillFromPopular(f)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-all ${
                          form.url === f.url
                            ? 'bg-[#6C63FF] text-white border-[#6C63FF]'
                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#6C63FF] hover:text-[#6C63FF]'
                        }`}>
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Name + URL */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Source Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Pulse Nigeria"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
              </div>
              <div>
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">RSS Feed URL *</label>
                <input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                  placeholder="https://www.pulse.ng/rss"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
              </div>
            </div>

            {/* Category multi-select */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-black text-gray-500 uppercase tracking-wider">
                  Categories * <span className="text-gray-400 font-normal">({selectedCats.length} selected)</span>
                </label>
                <div className="flex gap-2">
                  <button type="button" onClick={selectAll}
                    className="text-xs font-bold text-[#6C63FF] hover:underline">Select All</button>
                  <span className="text-gray-300">|</span>
                  <button type="button" onClick={clearAll}
                    className="text-xs font-bold text-gray-400 hover:underline">Clear</button>
                </div>
              </div>

              {/* Category grid with checkboxes */}
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 border border-gray-200 rounded-xl">
                {categories.map(cat => (
                  <label key={cat._id}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                      selectedCats.includes(cat._id)
                        ? 'bg-[#6C63FF]/10 border border-[#6C63FF]/30'
                        : 'bg-gray-50 border border-transparent hover:bg-gray-100'
                    }`}>
                    <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                      selectedCats.includes(cat._id)
                        ? 'bg-[#6C63FF]'
                        : 'border-2 border-gray-300 bg-white'
                    }`}
                      onClick={() => toggleCat(cat._id)}>
                      {selectedCats.includes(cat._id) && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-gray-700" onClick={() => toggleCat(cat._id)}>
                      {cat.name}
                    </span>
                  </label>
                ))}
              </div>

              {selectedCats.length === 0 && (
                <p className="text-xs text-amber-600 mt-1">⚠️ Select at least one category</p>
              )}
              {selectedCats.length > 1 && (
                <p className="text-xs text-[#6C63FF] mt-1">
                  ✓ {selectedCats.length} feed entries will be created (one per category)
                </p>
              )}
            </div>

            {/* Options */}
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.autoDraft}
                  onChange={e => setForm(f => ({ ...f, autoDraft: e.target.checked }))}
                  className="w-4 h-4 accent-[#6C63FF]" />
                <span className="text-sm font-semibold text-gray-700">Save as Draft</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.active}
                  onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
                  className="w-4 h-4 accent-[#6C63FF]" />
                <span className="text-sm font-semibold text-gray-700">Active</span>
              </label>
            </div>

            {!form.autoDraft && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xs text-amber-700 font-semibold">
                  ⚠️ Auto-publish is ON — articles will publish immediately without review
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <button onClick={resetForm}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm py-2.5 rounded-xl transition-colors">
                Cancel
              </button>
              <button onClick={() => createMutation.mutate()}
                disabled={!form.name || !form.url || selectedCats.length === 0 || createMutation.isPending}
                className="flex-1 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity">
                {createMutation.isPending ? 'Adding…' : `Add Feed Source${selectedCats.length > 1 ? ` (${selectedCats.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feeds list */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-2xl" />
          ))}
        </div>
      ) : feeds.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <p className="text-4xl mb-3">📡</p>
          <p className="text-lg font-black text-gray-500">No feed sources yet</p>
          <p className="text-gray-400 text-sm mt-1 mb-5">Add a news source to start auto-importing articles</p>
          <button onClick={() => setShowForm(true)}
            className="btn-primary inline-flex text-sm py-2.5 px-6">
            + Add Your First Feed
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Source</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden sm:table-cell">Category</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Mode</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden md:table-cell">Posts</th>
                <th className="text-left px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider hidden lg:table-cell">Last Checked</th>
                <th className="text-right px-5 py-3.5 text-xs font-black text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {feeds.map((feed: FeedSource) => (
                <tr key={feed._id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${feed.active ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                      <div>
                        <p className="font-semibold text-gray-900">{feed.name}</p>
                        <p className="text-xs text-gray-400 font-mono truncate max-w-[180px]">{feed.url}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">
                      {typeof feed.category === 'object' ? feed.category.name : feed.category}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      feed.autoDraft ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {feed.autoDraft ? 'Draft' : 'Auto-publish'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs font-mono text-gray-500 hidden md:table-cell">
                    {feed.postsCreated}
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-400 hidden lg:table-cell">
                    {feed.lastChecked
                      ? new Date(feed.lastChecked).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                      : 'Never'}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => toggleMutation.mutate({ id: feed._id, active: !feed.active })}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                          feed.active
                            ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                        }`}>
                        {feed.active ? 'Pause' : 'Activate'}
                      </button>
                      <button onClick={() => { if (confirm(`Delete "${feed.name}"?`)) deleteMutation.mutate(feed._id); }}
                        className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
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
  );
}
