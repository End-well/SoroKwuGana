import { useState } from 'react';
import { Link } from 'react-router-dom';
import { submitAdvert } from '../lib/api';

const PLANS = [
  { id: '1month',  label: '1 Month',  price: 15000,  features: ['1 banner ad', 'Standard placement', 'Basic analytics'] },
  { id: '6months', label: '6 Months', price: 75000,  features: ['2 banner ads', 'Premium placement', 'Full analytics', '10% discount'] },
  { id: '1year',   label: '1 Year',   price: 120000, features: ['3 banner ads', 'Top placement + sponsored posts', 'Full analytics', '33% discount'] },
];

function formatNGN(n: number) { return `₦${n.toLocaleString('en-NG')}`; }

export default function Advertise() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [plan, setPlan] = useState('');
  const [form, setForm] = useState({
    businessName: '', contactName: '', email: '', phone: '',
    adTitle: '', adDescription: '', adImageUrl: '', adLink: '',
  });
  const [advertId, setAdvertId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const data = await submitAdvert({ ...form, plan, amount: PLANS.find(p => p.id === plan)?.price });
      setAdvertId(data.id ?? data.advert?._id ?? ''); // backend returns { message, id, amount, plan }
      setStep(3);
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } } };
      setError(e2?.response?.data?.message ?? 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-screen-lg mx-auto px-4 py-14">

      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="font-display font-black text-4xl text-gray-900 dark:text-white mb-3">
          Advertise with <span className="gradient-text">SoroKwuGana</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto">
          Reach thousands of engaged Nigerian readers daily. Our audience is young, urban, and trend-conscious.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-12">
        {[
          { value: '10K+', label: 'Monthly Readers' },
          { value: '5K+', label: 'Newsletter Subscribers' },
          { value: '95%', label: 'Nigerian Audience' },
        ].map(s => (
          <div key={s.label} className="bg-gradient-to-br from-[#6C63FF]/10 to-[#FF4D6D]/10 rounded-2xl p-5 text-center">
            <p className="text-2xl font-black gradient-text">{s.value}</p>
            <p className="text-xs text-gray-500 font-semibold mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Step 1 — Choose plan */}
      {step === 1 && (
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6">Step 1 — Choose a Plan</h2>
          <div className="grid sm:grid-cols-3 gap-5 mb-8">
            {PLANS.map(p => (
              <button
                key={p.id}
                onClick={() => { setPlan(p.id); setStep(2); }}
                className={`text-left border-2 rounded-2xl p-6 transition-all hover:border-[#6C63FF] hover:shadow-md ${
                  plan === p.id ? 'border-[#6C63FF] bg-[#6C63FF]/5' : 'border-gray-200 bg-white dark:bg-gray-900 dark:border-gray-800'
                }`}
              >
                <p className="text-lg font-black text-gray-900 dark:text-white mb-1">{p.label}</p>
                <p className="text-2xl font-black gradient-text mb-4">{formatNGN(p.price)}</p>
                <ul className="space-y-1.5">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="text-emerald-500 font-bold">✓</span> {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 — Fill form */}
      {step === 2 && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setStep(1)} className="text-sm text-gray-400 hover:text-gray-600">← Back</button>
            <h2 className="text-xl font-black text-gray-900 dark:text-white">Step 2 — Your Details</h2>
            <span className="ml-auto text-sm font-bold text-[#6C63FF] bg-[#6C63FF]/10 px-3 py-1 rounded-full">
              {PLANS.find(p => p.id === plan)?.label} — {formatNGN(PLANS.find(p => p.id === plan)?.price ?? 0)}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { name: 'businessName', label: 'Business Name', placeholder: 'Your brand or company name' },
                { name: 'contactName',  label: 'Contact Name',  placeholder: 'Your full name' },
                { name: 'email',        label: 'Email',         placeholder: 'contact@yourbrand.com' },
                { name: 'phone',        label: 'Phone',         placeholder: '+234 801 234 5678' },
                { name: 'adTitle',      label: 'Ad Title',      placeholder: 'Short catchy headline' },
                { name: 'adLink',       label: 'Website / Link', placeholder: 'https://yourbrand.com' },
              ].map(f => (
                <div key={f.name}>
                  <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
                  <input
                    name={f.name}
                    value={(form as Record<string, string>)[f.name]}
                    onChange={handleChange}
                    required
                    placeholder={f.placeholder}
                    className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                  />
                </div>
              ))}
            </div>
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Ad Description</label>
              <textarea name="adDescription" value={form.adDescription} onChange={handleChange} required rows={3}
                className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none"
                placeholder="Describe your ad campaign briefly…" />
            </div>
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Ad Image URL (optional)</label>
              <input name="adImageUrl" value={form.adImageUrl} onChange={handleChange}
                className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                placeholder="https://cdn.yoursite.com/banner.jpg" />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? 'Submitting…' : 'Submit Advert Application'}
            </button>
          </form>
        </div>
      )}

      {/* Step 3 — Success */}
      {step === 3 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-5">🎉</div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Application Submitted!</h2>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            We've received your advert request and will review it within 24 hours.
            Use the link below to track your application and communicate with our team.
          </p>
          {advertId && (
            <Link
              to={`/advert/${advertId}`}
              className="btn-primary inline-flex"
            >
              View Your Advert Conversation →
            </Link>
          )}
          <p className="text-xs text-gray-400 mt-4">Bookmark that page — it's your private communication channel with us.</p>
        </div>
      )}
    </div>
  );
}
