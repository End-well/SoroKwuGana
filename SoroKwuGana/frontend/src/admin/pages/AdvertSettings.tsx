import { useState, useEffect } from 'react';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';

interface PaymentSettings {
  bankName: string;
  accountName: string;
  accountNumber: string;
  bankCode?: string;
  additionalInfo?: string;
}

interface Plan {
  id: string;
  label: string;
  price: number;
  popular: boolean;
  badge?: string;  // custom badge text e.g. "Gold", "Premium", "Most Popular"
  features: string[];
}

const BADGE_OPTIONS = [
  { value: '',          label: 'None' },
  { value: 'Most Popular', label: '🔥 Most Popular' },
  { value: 'Best Value',   label: '💎 Best Value' },
  { value: 'Premium',      label: '👑 Premium' },
  { value: 'Gold',         label: '🥇 Gold' },
  { value: 'Annual',       label: '📅 Annual' },
  { value: 'Starter',      label: '🚀 Starter' },
  { value: 'Pro',          label: '⚡ Pro' },
  { value: 'Enterprise',   label: '🏢 Enterprise' },
  { value: 'Recommended',  label: '✅ Recommended' },
  { value: 'New',          label: '🆕 New' },
];

const NIGERIAN_BANKS = [
  'Access Bank', 'Citibank Nigeria', 'Ecobank Nigeria', 'Fidelity Bank',
  'First Bank of Nigeria', 'First City Monument Bank (FCMB)', 'Globus Bank',
  'Guaranty Trust Bank (GTBank)', 'Heritage Bank', 'Keystone Bank',
  'Lotus Bank', 'Parallex Bank', 'Polaris Bank', 'Providus Bank',
  'Stanbic IBTC Bank', 'Standard Chartered Bank', 'Sterling Bank',
  'SunTrust Bank', 'Taj Bank', 'Titan Trust Bank', 'Union Bank of Nigeria',
  'United Bank for Africa (UBA)', 'Unity Bank', 'Wema Bank', 'Zenith Bank',
  'Kuda Bank', 'Opay', 'PalmPay', 'Moniepoint', 'VFD Microfinance Bank',
];

export default function AdvertSettings() {
  const qc = useQueryClient();

  // ── Status messages ────────────────────────────────────────────────────────
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const showMsg = (text: string, type: 'success' | 'error') => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 4000);
  };

  // ── Payment Settings ───────────────────────────────────────────────────────
  const [payment, setPayment] = useState<PaymentSettings>({
    bankName: '', accountName: '', accountNumber: '', bankCode: '', additionalInfo: '',
  });

  const { data: paymentData } = useQuery({
    queryKey: ['payment-settings'],
    queryFn: () => api.get('/adverts/payment-settings').then(r => r.data),
  });

  useEffect(() => {
    if (paymentData && paymentData !== null) {
      setPayment({
        bankName:       paymentData.bankName       ?? '',
        accountName:    paymentData.accountName    ?? '',
        accountNumber:  paymentData.accountNumber  ?? '',
        bankCode:       paymentData.bankCode        ?? '',
        additionalInfo: paymentData.additionalInfo  ?? '',
      });
    }
  }, [paymentData]);

  const savePayment = useMutation({
    mutationFn: () => api.put('/adverts/payment-settings', payment).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payment-settings'] }); showMsg('Payment details saved!', 'success'); },
    onError: () => showMsg('Failed to save payment details.', 'error'),
  });

  // ── Plan Settings ──────────────────────────────────────────────────────────
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editingPlan, setEditingPlan] = useState<string | null>(null);

  const { data: planData } = useQuery({
    queryKey: ['plan-settings'],
    queryFn: () => api.get('/adverts/plan-settings').then(r => r.data),
  });

  useEffect(() => {
    if (planData?.plans?.length) {
      setPlans(planData.plans.map((p: Plan) => ({
        ...p,
        features: Array.isArray(p.features) ? p.features.filter(Boolean) : [],
      })));
    }
  }, [planData]);

  const savePlans = useMutation({
    mutationFn: () => api.put('/adverts/plan-settings', { plans }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['plan-settings'] }); showMsg('Plans saved! Changes are live immediately.', 'success'); },
    onError: () => showMsg('Failed to save plans.', 'error'),
  });

  const updatePrice   = (id: string, price: number)                      => setPlans(ps => ps.map(p => p.id === id ? { ...p, price } : p));
  const updatePopular = (id: string, popular: boolean)                   => setPlans(ps => ps.map(p => p.id === id ? { ...p, popular } : p));
  const updateFeature = (id: string, i: number, val: string)             => setPlans(ps => ps.map(p => p.id === id ? { ...p, features: p.features.map((f, j) => j === i ? val : f) } : p));
  const addFeature    = (id: string)                                      => setPlans(ps => ps.map(p => p.id === id ? { ...p, features: [...p.features, ''] } : p));
  const removeFeature = (id: string, i: number)                          => setPlans(ps => ps.map(p => p.id === id ? { ...p, features: p.features.filter((_, j) => j !== i) } : p));

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Advert Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure payment details and advertising plan prices</p>
      </div>

      {/* Status message */}
      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-semibold border ${
          msg.type === 'success'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-red-50 text-red-600 border-red-200'
        }`}>
          {msg.type === 'success' ? '✅' : '❌'} {msg.text}
        </div>
      )}

      {/* ── Payment Details ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <span className="text-xl">🏦</span>
          </div>
          <div>
            <h2 className="text-base font-black text-gray-900">Payment Details</h2>
            <p className="text-xs text-gray-400">Shown to advertisers automatically after their advert is approved</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Bank Name *</label>
              <select value={payment.bankName}
                onChange={e => setPayment(p => ({ ...p, bankName: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                <option value="">Select your bank…</option>
                {NIGERIAN_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              {/* Manual override */}
              <input value={payment.bankName}
                onChange={e => setPayment(p => ({ ...p, bankName: e.target.value }))}
                placeholder="Or type bank name manually…"
                className="mt-2 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Account Name *</label>
              <input value={payment.accountName}
                onChange={e => setPayment(p => ({ ...p, accountName: e.target.value }))}
                placeholder="SoroKwuGana Blog"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Account Number *</label>
              <input value={payment.accountNumber}
                onChange={e => setPayment(p => ({ ...p, accountNumber: e.target.value }))}
                placeholder="0123456789" maxLength={10}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Sort Code (optional)</label>
              <input value={payment.bankCode ?? ''}
                onChange={e => setPayment(p => ({ ...p, bankCode: e.target.value }))}
                placeholder="e.g. 058152052"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Additional Instructions</label>
              <input value={payment.additionalInfo ?? ''}
                onChange={e => setPayment(p => ({ ...p, additionalInfo: e.target.value }))}
                placeholder="e.g. Use business name as payment reference"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>
          </div>

          {/* Live preview */}
          {payment.accountNumber && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mt-2">
              <p className="text-xs font-black text-emerald-700 mb-3">👁 Preview — what advertisers see after approval:</p>
              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-emerald-600 text-xs font-semibold">Bank</p>
                  <p className="font-bold text-gray-900">{payment.bankName || '—'}</p>
                </div>
                <div>
                  <p className="text-emerald-600 text-xs font-semibold">Account Name</p>
                  <p className="font-bold text-gray-900">{payment.accountName || '—'}</p>
                </div>
                <div>
                  <p className="text-emerald-600 text-xs font-semibold">Account Number</p>
                  <p className="font-black text-gray-900 text-xl tracking-widest">{payment.accountNumber}</p>
                </div>
              </div>
              {payment.additionalInfo && (
                <p className="mt-2 text-xs text-emerald-700 bg-emerald-100 rounded-xl px-3 py-2">{payment.additionalInfo}</p>
              )}
            </div>
          )}

          <button onClick={() => savePayment.mutate()}
            disabled={!payment.bankName || !payment.accountName || !payment.accountNumber || savePayment.isPending}
            className="bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity">
            {savePayment.isPending ? 'Saving…' : '💾 Save Payment Details'}
          </button>
        </div>
      </div>

      {/* ── Advertising Plans ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
              <span className="text-xl">📋</span>
            </div>
            <div>
              <h2 className="text-base font-black text-gray-900">Advertising Plans</h2>
              <p className="text-xs text-gray-400">Set prices and features — changes are live immediately</p>
            </div>
          </div>
        </div>

        {plans.length === 0 ? (
          <div className="text-center py-8 text-gray-400 animate-pulse">Loading plans…</div>
        ) : (
          <div className="space-y-4">
            {plans.map(plan => (
              <div key={plan.id} className={`border-2 rounded-2xl p-5 transition-all ${
                editingPlan === plan.id ? 'border-[#6C63FF] bg-[#6C63FF]/3' : 'border-gray-200'
              }`}>
                {/* Plan header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-black text-gray-900 text-lg">{plan.label}</span>
                    <span className="font-black gradient-text text-xl">{formatNGN(plan.price)}</span>
                    {(plan.badge || plan.popular) && (
                      <span className="text-xs font-black bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white px-2.5 py-1 rounded-full">
                        {plan.badge || 'Most Popular'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setEditingPlan(editingPlan === plan.id ? null : plan.id)}
                      className={`text-xs font-bold px-4 py-2 rounded-xl transition-colors ${
                        editingPlan === plan.id
                          ? 'bg-[#6C63FF] text-white'
                          : 'bg-[#6C63FF]/10 text-[#6C63FF] hover:bg-[#6C63FF]/20'
                      }`}>
                      {editingPlan === plan.id ? '✓ Done' : 'Edit'}
                    </button>
                    <button onClick={() => setPlans(ps => ps.filter(p => p.id !== plan.id))}
                      className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition-colors">
                      ✕
                    </button>
                  </div>
                </div>

                {/* Features preview */}
                {editingPlan !== plan.id && (
                  <ul className="space-y-1">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="text-emerald-500 font-black">✓</span> {f}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Edit form */}
                {editingPlan === plan.id && (
                  <div className="space-y-4 mt-4 pt-4 border-t border-gray-100">
                    <div className="grid sm:grid-cols-2 gap-4">
                      {/* Label */}
                      <div>
                        <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">
                          Plan Name *
                        </label>
                        <input type="text" value={plan.label}
                          onChange={e => setPlans(ps => ps.map(p => p.id === plan.id ? { ...p, label: e.target.value } : p))}
                          placeholder="e.g. 1 Month"
                          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
                      </div>

                      {/* Price */}
                      <div>
                        <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">
                          Price (₦) *
                        </label>
                        <input type="number" value={plan.price} min={0}
                          onChange={e => updatePrice(plan.id, Number(e.target.value))}
                          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
                        <p className="text-xs text-gray-400 mt-1">{formatNGN(plan.price || 0)}</p>
                      </div>

                      {/* Badge selector */}
                      <div>
                        <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">
                          Badge / Tag
                        </label>
                        <select
                          value={plan.badge ?? (plan.popular ? 'Most Popular' : '')}
                          onChange={e => setPlans(ps => ps.map(p => p.id === plan.id
                            ? { ...p, badge: e.target.value, popular: e.target.value === 'Most Popular' }
                            : p
                          ))}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                          {BADGE_OPTIONS.map(b => (
                            <option key={b.value} value={b.value}>{b.label}</option>
                          ))}
                        </select>
                        <p className="text-xs text-gray-400 mt-1">
                          Shown as a highlight tag on the plan card
                        </p>
                      </div>
                    </div>

                    {/* Features */}
                    <div>
                      <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-2">
                        Plan Features
                      </label>
                      <div className="space-y-2">
                        {plan.features.map((f, i) => (
                          <div key={`${plan.id}-feat-${i}`} className="flex gap-2 items-center">
                            <span className="text-emerald-500 font-black flex-shrink-0">✓</span>
                            <input
                              type="text"
                              value={f ?? ''}
                              onChange={e => updateFeature(plan.id, i, e.target.value)}
                              placeholder="e.g. 1 banner ad"
                              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
                            <button onClick={() => removeFeature(plan.id, i)}
                              className="text-red-400 hover:text-red-600 font-bold px-2 transition-colors text-lg flex-shrink-0">
                              ×
                            </button>
                          </div>
                        ))}
                        <button onClick={() => addFeature(plan.id)}
                          className="text-xs font-bold text-[#6C63FF] hover:text-[#FF4D6D] transition-colors flex items-center gap-1 mt-1">
                          + Add feature
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <button onClick={() => savePlans.mutate()}
                disabled={savePlans.isPending}
                className="bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity">
                {savePlans.isPending ? 'Saving…' : '💾 Save All Plans'}
              </button>
              <button onClick={() => {
                const newId = `plan-${Date.now()}`;
                setPlans(ps => [...ps, { id: newId, label: 'New Plan', price: 0, popular: false, features: ['Feature 1'] }]);
                setEditingPlan(newId);
              }}
                className="bg-gray-900 text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition-colors">
                + Add Plan
              </button>
              <button onClick={() => setEditingPlan(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm px-4 py-2.5 rounded-xl transition-colors">
                Close All
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
