import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { submitAdvert, api } from '../lib/api';
import PageMeta from '../../components/PageMeta';

interface Plan {
  id: string;
  label: string;
  price: number;
  popular: boolean;
  badge?: string;
  features: string[];
}

const DEFAULT_PLANS: Plan[] = [
  { id: '1month',  label: '1 Month',  price: 15000,  popular: false, badge: '',             features: ['1 banner ad', 'Standard placement', 'Basic analytics report'] },
  { id: '6months', label: '6 Months', price: 75000,  popular: true,  badge: 'Most Popular', features: ['2 banner ads', 'Premium placement', 'Full analytics', '10% discount'] },
  { id: '1year',   label: '1 Year',   price: 120000, popular: false, badge: '',             features: ['3 banner ads', 'Top placement + sponsored posts', 'Full analytics', '33% discount'] },
];

function formatNGN(n: number) { return `₦${n.toLocaleString('en-NG')}`; }

export default function Advertise() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [plan, setPlan] = useState('');

  // Load plans from API — falls back to defaults if API not available
  const { data: planData } = useQuery({
    queryKey: ['plan-settings'],
    queryFn: () => api.get('/adverts/plan-settings').then(r => r.data),
  });
  const PLANS: Plan[] = planData?.plans?.length ? planData.plans : DEFAULT_PLANS;
  const [form, setForm] = useState({
    businessName: '', contactName: '', email: '', phone: '',
    adTitle: '', adDescription: '', adImageUrl: '', adLinkUrl: '',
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
      const selectedPlan = PLANS.find(p => p.id === plan);
      const data = await submitAdvert({
        ...form,
        plan,
        amount: selectedPlan?.price,
        // ensure adDescription meets 10 char minimum
        adDescription: form.adDescription.trim(),
      });
      setAdvertId(data.id ?? data.advert?._id ?? '');
      setStep(3);
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const errors = e2?.response?.data?.errors;
      if (errors) {
        const msg = Object.values(errors).flat().join('. ');
        setError(msg);
      } else {
        setError(e2?.response?.data?.message ?? 'Submission failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-screen-lg mx-auto px-4 py-10">
      <PageMeta
        title="Advertise with SoroKwuGana"
        description="Reach thousands of engaged Nigerian readers daily. Flexible advertising packages for businesses of all sizes."
        url="/advertise"
      />

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="font-display font-black text-3xl sm:text-4xl text-gray-900 mb-3">
          Advertise with <span className="gradient-text">SoroKwuGana</span>
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Reach thousands of engaged Nigerian readers daily. Our audience is young, urban, and trend-conscious.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-10">
        {[
          { value: '10K+', label: 'Monthly Readers', emoji: '👥' },
          { value: '5K+',  label: 'Subscribers',     emoji: '📬' },
          { value: '95%',  label: 'Nigerian Audience',emoji: '🇳🇬' },
        ].map(s => (
          <div key={s.label} className="bg-gradient-to-br from-[#6C63FF]/8 to-[#FF4D6D]/8 rounded-2xl p-4 text-center border border-purple-100">
            <p className="text-xl mb-1">{s.emoji}</p>
            <p className="text-xl sm:text-2xl font-black gradient-text">{s.value}</p>
            <p className="text-xs text-gray-500 font-semibold mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8 max-w-xs mx-auto">
        {[1, 2, 3].map(n => (
          <div key={n} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
              step >= n ? 'bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white' : 'bg-gray-100 text-gray-400'
            }`}>{n}</div>
            {n < 3 && <div className={`flex-1 h-0.5 rounded ${step > n ? 'bg-[#6C63FF]' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      {/* Step 1 — Choose plan */}
      {step === 1 && (
        <div>
          <h2 className="text-xl font-black text-gray-900 mb-6 text-center">Choose a Plan</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {PLANS.map(p => (
              <button key={p.id} onClick={() => { setPlan(p.id); setStep(2); }}
                className={`relative text-left border-2 rounded-2xl p-6 transition-all hover:shadow-lg ${
                  (p.popular || p.badge)
                    ? 'border-[#6C63FF] bg-[#6C63FF]/3 shadow-md'
                    : 'border-gray-200 bg-white hover:border-[#6C63FF]'
                }`}>
                {(p.badge || p.popular) && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white text-xs font-black px-3 py-1 rounded-full whitespace-nowrap">
                    {p.badge || 'Most Popular'}
                  </span>
                )}
                <p className="text-lg font-black text-gray-900 mb-1">{p.label}</p>
                <p className="text-2xl font-black gradient-text mb-5">{formatNGN(p.price)}</p>
                <ul className="space-y-2">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-emerald-500 font-black flex-shrink-0 mt-0.5">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 w-full bg-gray-100 hover:bg-[#6C63FF] hover:text-white text-gray-700 font-bold text-sm py-2.5 rounded-xl transition-colors text-center">
                  Select Plan →
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 — Fill form */}
      {step === 2 && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setStep(1)} className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
              ← Back
            </button>
            <h2 className="text-xl font-black text-gray-900">Your Details</h2>
            <span className="ml-auto text-sm font-bold text-[#6C63FF] bg-[#6C63FF]/10 px-3 py-1 rounded-full">
              {PLANS.find(p => p.id === plan)?.label} — {formatNGN(PLANS.find(p => p.id === plan)?.price ?? 0)}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { name: 'businessName', label: 'Business Name *',  placeholder: 'Your brand or company name' },
                { name: 'contactName',  label: 'Contact Name *',   placeholder: 'Your full name' },
                { name: 'email',        label: 'Email *',          placeholder: 'contact@yourbrand.com', type: 'email' },
                { name: 'phone',        label: 'Phone',            placeholder: '+234 801 234 5678' },
                { name: 'adTitle',      label: 'Ad Title *',       placeholder: 'Short catchy headline' },
                { name: 'adLinkUrl',    label: 'Website Link',     placeholder: 'https://yourbrand.com', type: 'url' },
              ].map(f => (
                <div key={f.name}>
                  <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
                  <input
                    name={f.name}
                    type={f.type ?? 'text'}
                    value={(form as Record<string, string>)[f.name]}
                    onChange={handleChange}
                    required={f.label.includes('*')}
                    placeholder={f.placeholder}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">
                Ad Description * <span className="text-gray-400 font-normal">(min 10 characters)</span>
              </label>
              <textarea name="adDescription" value={form.adDescription} onChange={handleChange}
                required minLength={10} rows={4}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none"
                placeholder="Describe your ad campaign, target audience, and what you want to promote…" />
              <p className="text-xs text-gray-400 mt-1">{form.adDescription.length} / 500 characters</p>
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Ad Image URL (optional)</label>
              <input name="adImageUrl" value={form.adImageUrl} onChange={handleChange} type="url"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                placeholder="https://cdn.yoursite.com/banner.jpg" />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading || form.adDescription.length < 10}
              className="btn-primary w-full justify-center disabled:opacity-50">
              {loading ? 'Submitting…' : 'Submit Advert Application →'}
            </button>

            <p className="text-xs text-gray-400 text-center">
              We review all applications within 24 hours and contact you via email.
            </p>
          </form>
        </div>
      )}

      {/* Step 3 — Success */}
      {step === 3 && (
        <div className="text-center py-12 max-w-md mx-auto">
          <div className="text-6xl mb-5">🎉</div>
          <h2 className="text-2xl font-black text-gray-900 mb-3">Application Submitted!</h2>
          <p className="text-gray-500 mb-6">
            We've received your advert request and will review it within 24 hours.
            Use the link below to track your application and chat with our team.
          </p>
          {advertId ? (
            <Link to={`/advert/${advertId}`} className="btn-primary inline-flex mb-4">
              View Your Advert Chat →
            </Link>
          ) : (
            <p className="text-sm text-gray-400 mb-4">Check your email for confirmation details.</p>
          )}
          <p className="text-xs text-gray-400">
            📌 Bookmark your advert conversation page — it's your private channel with our team.
          </p>
          <button onClick={() => { setStep(1); setPlan(''); setForm({ businessName: '', contactName: '', email: '', phone: '', adTitle: '', adDescription: '', adImageUrl: '', adLinkUrl: '' }); }}
            className="mt-6 text-sm text-[#6C63FF] hover:underline">
            Submit another application
          </button>
        </div>
      )}
    </div>
  );
}
