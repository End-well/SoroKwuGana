import { useState } from 'react';
import { subscribeNewsletter } from '../../lib/api';

export default function NewsletterWidget() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    try {
      await subscribeNewsletter(email.trim());
      setStatus('success');
      setMsg('You\'re subscribed! Check your inbox for a confirmation.');
      setEmail('');
    } catch (err: unknown) {
      setStatus('error');
      const e = err as { response?: { data?: { message?: string } } };
      setMsg(e?.response?.data?.message ?? 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#1a1040] to-[#2d1b69] rounded-3xl p-8 text-center">
      <div className="text-4xl mb-3">📬</div>
      <h3 className="font-black text-white text-xl mb-2">Stay in the Loop</h3>
      <p className="text-sm text-white/60 mb-6 max-w-xs mx-auto">
        Get the freshest Nigerian entertainment and lifestyle news delivered to your inbox weekly.
      </p>
      {status === 'success' ? (
        <div className="bg-emerald-500/20 border border-emerald-400/30 rounded-2xl px-5 py-4">
          <p className="text-sm font-semibold text-emerald-300">🎉 {msg}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="flex-1 bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#6C63FF]"
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-60 transition-opacity whitespace-nowrap"
          >
            {status === 'loading' ? '…' : 'Subscribe'}
          </button>
        </form>
      )}
      {status === 'error' && (
        <p className="text-xs text-red-400 mt-2">{msg}</p>
      )}
      <p className="text-xs text-white/30 mt-3">No spam. Unsubscribe anytime.</p>
    </div>
  );
}
