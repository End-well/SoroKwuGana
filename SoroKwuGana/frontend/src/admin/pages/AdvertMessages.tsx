import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { uploadImage } from '../lib/uploadImage';
import type { Advert, AdvertMessage } from '../types';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

const STATUS_COLOR: Record<string, string> = {
  pending:  'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
  expired:  'bg-gray-100 text-gray-500',
};

export default function AdvertMessages() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-advert-messages', id],
    queryFn: () => api.get(`/adverts/${id}/messages`).then(r => r.data),
    refetchInterval: 15000,
    enabled: !!id,
  });

  const messages: AdvertMessage[] = data?.messages ?? [];
  const advert: Advert | null = data?.advert ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const sendMutation = useMutation({
    mutationFn: (payload: { text: string; imageUrl?: string; sender: 'admin' }) =>
      api.post(`/adverts/${id}/messages`, payload).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-advert-messages', id] });
      setText('');
      setImageFile(null);
    },
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !imageFile) return;
    setError('');
    let imageUrl = '';
    if (imageFile) {
      setUploading(true);
      try { imageUrl = await uploadImage(imageFile); }
      catch (e: unknown) { setError((e as Error).message); setUploading(false); return; }
      setUploading(false);
    }
    setSending(true);
    try {
      await sendMutation.mutateAsync({
        text: text.trim() || (imageUrl ? '📎 Image attached' : ''),
        imageUrl: imageUrl || undefined,
        sender: 'admin',
      });
    } catch {
      setError('Failed to send. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="w-8 h-8 border-2 border-[#6C63FF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin/adverts" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          ← Adverts
        </Link>
        <h1 className="text-2xl font-black text-gray-900">Advert Messages</h1>
      </div>

      {/* Advert summary */}
      {advert && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="font-black text-gray-900">{advert.businessName}</p>
              <p className="text-sm text-gray-500 mt-0.5">{advert.adTitle}</p>
              <p className="text-xs text-gray-400 mt-1">{advert.email} · {advert.phone}</p>
            </div>
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full capitalize ${STATUS_COLOR[advert.status] ?? 'bg-gray-100 text-gray-500'}`}>
              {advert.status}
            </span>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-sm font-black text-gray-900">Conversation</p>
          <p className="text-xs text-gray-400 mt-0.5">Auto-refreshes every 15 seconds</p>
        </div>

        <div className="px-5 py-4 space-y-4 min-h-[240px] max-h-[400px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <p className="text-3xl mb-2">💬</p>
              <p className="text-sm text-gray-400">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg._id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.isSystem
                    ? 'bg-blue-50 border border-blue-100 text-blue-800 text-xs text-center w-full max-w-full rounded-xl'
                    : msg.sender === 'admin'
                    ? 'bg-[#6C63FF] text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                }`}>
                  {!msg.isSystem && (
                    <p className={`text-[10px] font-bold mb-1 ${msg.sender === 'admin' ? 'text-white/70' : 'text-gray-400'}`}>
                      {msg.sender === 'admin' ? '🛡 Admin' : '📢 Advertiser'}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  {msg.imageUrl && (
                    <a href={msg.imageUrl} target="_blank" rel="noopener noreferrer" className="block mt-2">
                      <img src={msg.imageUrl} alt="attachment" className="rounded-xl max-h-48 object-cover w-full" />
                    </a>
                  )}
                  <p className={`text-[10px] mt-1 ${msg.sender === 'admin' ? 'text-white/50 text-right' : 'text-gray-400'}`}>
                    {timeAgo(msg.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="px-5 py-4 border-t border-gray-100 space-y-2">
          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
          {imageFile && (
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
              <span className="text-sm">📎 {imageFile.name}</span>
              <button type="button" onClick={() => setImageFile(null)} className="ml-auto text-gray-400 hover:text-red-500 text-xs font-bold">✕</button>
            </div>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={() => fileRef.current?.click()}
              className="flex-shrink-0 p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors">
              📎
            </button>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Type your reply…"
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
            />
            <button type="submit" disabled={(!text.trim() && !imageFile) || sending || uploading}
              className="flex-shrink-0 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-40 transition-opacity">
              {uploading ? '⬆' : sending ? '…' : 'Send'}
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => setImageFile(e.target.files?.[0] ?? null)} />
        </form>
      </div>
    </div>
  );
}
