import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { uploadImage } from '../lib/uploadImage';
import type { Category } from '../types';

type PostType = 'article' | 'story' | 'video';

interface PostForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  categoryId: string;
  tags: string;
  published: boolean;
  postType: PostType;
  videoUrl: string;    // YouTube / TikTok / any embed URL
  storyText: string;   // short story / caption
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function getYouTubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s]+)/);
  return m?.[1] ?? null;
}

function getTikTokId(url: string) {
  const m = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  return m?.[1] ?? null;
}

export default function PostEditor() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isNew = !id;

  const [form, setForm] = useState<PostForm>({
    title: '', slug: '', excerpt: '', content: '',
    coverImage: '', categoryId: '', tags: '', published: false,
    postType: 'article', videoUrl: '', storyText: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: postData } = useQuery({
    queryKey: ['admin-post', id],
    queryFn: () => api.get(`/admin/posts/${id}`).then(r => r.data),
    enabled: !!id,
  });

  const { data: catData } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
  });
  const categories: Category[] = Array.isArray(catData) ? catData : (catData?.categories ?? []);

  useEffect(() => {
    if (!postData) return;
    setForm({
      title: postData.title ?? '',
      slug: postData.slug ?? '',
      excerpt: postData.excerpt ?? '',
      content: postData.content ?? '',
      coverImage: postData.coverImage ?? '',
      categoryId: postData.category?._id ?? postData.category ?? '',
      tags: Array.isArray(postData.tags)
        ? postData.tags.map((t: { name?: string } | string) => (typeof t === 'string' ? t : t.name)).join(', ')
        : '',
      published: postData.published ?? false,
      postType: postData.postType ?? 'article',
      videoUrl: postData.videoUrl ?? '',
      storyText: postData.storyText ?? '',
    });
    if (postData.coverImage) setImagePreview(postData.coverImage);
  }, [postData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const v = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setForm(f => {
      const updated = { ...f, [name]: v };
      if (name === 'title') updated.slug = slugify(value);
      return updated;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!imageFile) return;
    setUploading(true);
    try {
      const url = await uploadImage(imageFile);
      setForm(f => ({ ...f, coverImage: url }));
      setImagePreview(url);
      setImageFile(null);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally { setUploading(false); }
  };

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      isNew
        ? api.post('/posts', payload).then(r => r.data)
        : api.patch(`/posts/${id}`, payload).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-posts'] });
      navigate('/admin/posts');
    },
  });

  const handleSave = async (pub?: boolean) => {
    setSaving(true); setError('');
    try {
      // Build content from postType
      let finalContent = form.content;
      if (form.postType === 'story') {
        finalContent = form.storyText
          ? `<p class="story-text">${form.storyText.replace(/\n/g, '</p><p class="story-text">')}</p>`
          : form.content;
      }
      if (form.postType === 'video' && form.videoUrl) {
        // Embed the URL directly in content — Article page extracts and renders it
        finalContent = `${form.videoUrl}\n\n${form.content}`.trim();
      }

      const payload = {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        content: finalContent,
        coverImage: form.coverImage || undefined,
        categoryId: form.categoryId,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        published: pub ?? form.published,
        videoUrl: form.videoUrl || undefined,
        postType: form.postType,
      };
      await saveMutation.mutateAsync(payload);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      setError(err?.response?.data?.message ?? 'Failed to save. Please try again.');
    } finally { setSaving(false); }
  };

  const POST_TYPES: { value: PostType; label: string; emoji: string; desc: string }[] = [
    { value: 'article', label: 'Article',  emoji: '📰', desc: 'Full written article with text and images' },
    { value: 'story',   label: 'Story',    emoji: '✍️', desc: 'Short story or caption post' },
    { value: 'video',   label: 'Video',    emoji: '🎬', desc: 'YouTube or TikTok video post' },
  ];

  const ytPreviewId = getYouTubeId(form.videoUrl);

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/admin/posts" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">← Posts</Link>
        <h1 className="text-2xl font-black text-gray-900">{isNew ? 'New Post' : 'Edit Post'}</h1>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {/* Post type selector */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-5">
        <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-3">Post Type</label>
        <div className="grid grid-cols-3 gap-3">
          {POST_TYPES.map(pt => (
            <button
              key={pt.value}
              type="button"
              onClick={() => setForm(f => ({ ...f, postType: pt.value }))}
              className={`flex flex-col items-center gap-1.5 p-4 rounded-xl border-2 transition-all text-center ${
                form.postType === pt.value
                  ? 'border-[#6C63FF] bg-[#6C63FF]/5'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <span className="text-2xl">{pt.emoji}</span>
              <span className="font-bold text-sm text-gray-900">{pt.label}</span>
              <span className="text-xs text-gray-400 leading-tight">{pt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-1.5">Title *</label>
              <input name="title" value={form.title} onChange={handleChange} required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                placeholder="Enter post title…" />
            </div>
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-1.5">Slug</label>
              <input name="slug" value={form.slug} onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                placeholder="auto-generated-from-title" />
            </div>
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-1.5">Excerpt</label>
              <textarea name="excerpt" value={form.excerpt} onChange={handleChange} rows={2}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none"
                placeholder="Short summary shown in article cards…" />
            </div>

            {/* Video URL — only for video type */}
            {form.postType === 'video' && (
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-1.5">
                  🎬 Video URL <span className="text-gray-400 font-normal">(YouTube or TikTok)</span>
                </label>
                <input name="videoUrl" value={form.videoUrl} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                  placeholder="https://youtube.com/watch?v=... or https://tiktok.com/@.../video/..." />
                {/* YouTube preview */}
                {ytPreviewId && (
                  <div className="mt-3 rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${ytPreviewId}`}
                      className="w-full h-full"
                      allowFullScreen
                      title="YouTube preview"
                    />
                  </div>
                )}
                {/* TikTok preview */}
                {getTikTokId(form.videoUrl) && (
                  <div className="mt-3 flex justify-center">
                    <iframe
                      src={`https://www.tiktok.com/embed/v2/${getTikTokId(form.videoUrl)}`}
                      className="w-full max-w-xs rounded-xl"
                      style={{ height: '480px', border: 'none' }}
                      allowFullScreen
                      title="TikTok preview"
                    />
                  </div>
                )}
                {!ytPreviewId && !getTikTokId(form.videoUrl) && form.videoUrl && (
                  <p className="text-xs text-amber-600 mt-2">⚠️ Paste a YouTube or TikTok URL to see a preview</p>
                )}
              </div>
            )}

            {/* Story text — only for story type */}
            {form.postType === 'story' && (
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-1.5">
                  ✍️ Story / Caption
                </label>
                <textarea name="storyText" value={form.storyText} onChange={handleChange} rows={6}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none leading-relaxed"
                  placeholder="Tell your story… (plain text, no HTML needed)" />
                <p className="text-xs text-gray-400 mt-1">Each paragraph will be automatically formatted.</p>
              </div>
            )}

            {/* Full content — always shown for articles, optional for others */}
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-1.5">
                {form.postType === 'article' ? 'Content * (HTML supported)' : 'Additional Content (optional)'}
              </label>
              <textarea name="content" value={form.content} onChange={handleChange}
                rows={form.postType === 'article' ? 20 : 6}
                required={form.postType === 'article'}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none font-mono leading-relaxed"
                placeholder={form.postType === 'article' ? '<p>Write your article here…</p>' : 'Extra context or description…'} />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Publish */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <h3 className="text-sm font-black text-gray-900">Publish</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" name="published" checked={form.published} onChange={handleChange}
                className="w-4 h-4 rounded accent-[#6C63FF]" />
              <span className="text-sm font-semibold text-gray-700">Publish immediately</span>
            </label>
            {form.published && (
              <p className="text-xs text-emerald-600 bg-emerald-50 rounded-xl px-3 py-2">
                🐦 Will auto-tweet to @SoroKwuGan1l when published
              </p>
            )}
            <div className="flex gap-2 pt-1">
              <button onClick={() => handleSave(false)} disabled={saving}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm py-2.5 rounded-xl transition-colors disabled:opacity-50">
                {saving ? 'Saving…' : 'Save Draft'}
              </button>
              <button onClick={() => handleSave(true)} disabled={saving}
                className="flex-1 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity">
                {saving ? '…' : 'Publish'}
              </button>
            </div>
          </div>

          {/* Category */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-2">Category *</label>
            <select name="categoryId" value={form.categoryId} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
              <option value="">Select category…</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <label className="text-xs font-black text-gray-400 uppercase tracking-wider block mb-2">Tags</label>
            <input name="tags" value={form.tags} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              placeholder="nollywood, music, style (comma-separated)" />
          </div>

          {/* Cover Image */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <label className="text-xs font-black text-gray-400 uppercase tracking-wider block">Cover Image</label>
            {imagePreview && (
              <div className="relative rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
                <img src={imagePreview} alt="Cover" className="w-full h-full object-cover" />
                <button type="button"
                  onClick={() => { setImagePreview(''); setForm(f => ({ ...f, coverImage: '' })); setImageFile(null); }}
                  className="absolute top-2 right-2 bg-black/60 text-white text-xs font-bold w-7 h-7 rounded-full flex items-center justify-center hover:bg-red-500 transition-colors">✕</button>
              </div>
            )}
            <input name="coverImage" value={form.coverImage} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              placeholder="https://cdn.example.com/image.jpg" />
            <div className="flex gap-2">
              <button type="button" onClick={() => fileRef.current?.click()}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-2 rounded-xl transition-colors">
                📁 Choose File
              </button>
              {imageFile && (
                <button type="button" onClick={handleUpload} disabled={uploading}
                  className="flex-1 bg-[#6C63FF] text-white font-bold text-xs py-2 rounded-xl hover:bg-[#5a52e8] disabled:opacity-60 transition-colors">
                  {uploading ? 'Uploading…' : '⬆ Upload'}
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>

          {/* Social preview */}
          <div className="bg-gradient-to-br from-[#1a1040] to-[#2d1b69] rounded-2xl p-4">
            <p className="text-xs font-black text-white/50 uppercase tracking-wider mb-3">Social Preview</p>
            <div className="bg-white/10 rounded-xl p-3 space-y-1.5">
              {imagePreview && (
                <div className="rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
                  <img src={imagePreview} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              <p className="text-xs font-bold text-white line-clamp-2">{form.title || 'Post title…'}</p>
              <p className="text-xs text-white/50 line-clamp-2">{form.excerpt || 'Post excerpt…'}</p>
              <p className="text-[10px] text-white/30">sorokwugana.com.ng</p>
            </div>
            <p className="text-[10px] text-white/40 mt-2 text-center">
              🐦 Auto-tweets to @SoroKwuGan1l on publish
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
