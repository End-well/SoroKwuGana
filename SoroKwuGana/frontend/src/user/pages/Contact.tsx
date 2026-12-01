import { useState } from 'react';
import { api } from '../lib/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await api.post('/contact', form);
      setStatus('success');
      setMsg('Message sent! We\'ll get back to you within 24 hours.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setStatus('error');
      setMsg('Failed to send. Please try emailing us directly at sorokwugana@gmail.com');
    }
  };

  return (
    <div className="max-w-screen-md mx-auto px-4 py-14">
      <div className="mb-10">
        <h1 className="font-display font-black text-4xl text-gray-900 dark:text-white mb-3">Get in Touch</h1>
        <p className="text-lg text-gray-500">Story tip, advertising inquiry, or just want to say hi? We're all ears.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-5 mb-10">
        {[
          { icon: '📧', label: 'Email', value: 'sorokwugana@gmail.com', href: 'mailto:sorokwugana@gmail.com' },
          { icon: '📸', label: 'Instagram', value: '@sorokwugana', href: 'https://instagram.com/sorokwugana' },
          { icon: '🐦', label: 'Twitter/X', value: '@SoroKwuGan1l', href: 'https://x.com/SoroKwuGan1l' },
        ].map(c => (
          <a key={c.label} href={c.href} target="_blank" rel="noopener noreferrer"
            className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-5 hover:bg-[#6C63FF]/5 hover:border-[#6C63FF]/20 border border-transparent transition-all"
          >
            <div className="text-2xl mb-2">{c.icon}</div>
            <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-1">{c.label}</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{c.value}</p>
          </a>
        ))}
      </div>

      {status === 'success' ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-6 py-8 text-center">
          <p className="text-3xl mb-3">🎉</p>
          <p className="font-black text-emerald-800 text-lg">{msg}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Name</label>
              <input name="name" value={form.name} onChange={handleChange} required
                className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                placeholder="Your name" />
            </div>
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required
                className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                placeholder="your@email.com" />
            </div>
          </div>
          <div>
            <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Subject</label>
            <select name="subject" value={form.subject} onChange={handleChange} required
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
            >
              <option value="">Select a subject…</option>
              <option>Story Tip</option>
              <option>Advertising Inquiry</option>
              <option>Correction Request</option>
              <option>Partnership</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Message</label>
            <textarea name="message" value={form.message} onChange={handleChange} required rows={5}
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none"
              placeholder="Tell us everything…" />
          </div>
          {status === 'error' && <p className="text-sm text-red-500">{msg}</p>}
          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full justify-center">
            {status === 'loading' ? 'Sending…' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}
