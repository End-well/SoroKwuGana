import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';

// ── Types ─────────────────────────────────────────────────────────────────────
interface PaymentSettings {
  bankName: string;
  accountName: string;
  accountNumber: string;
  bankCode: string;
  additionalInfo: string;
}

interface Plan {
  id: string;
  label: string;
  price: number;
  popular: boolean;
  badge: string;
  features: string[];
}

// ── Constants ─────────────────────────────────────────────────────────────────
function formatNGN(n: number) {
  return `₦${(n || 0).toLocaleString('en-NG')}`;
}

const BADGE_OPTIONS = [
  { value: '',             label: 'None — no badge' },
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
  'Access Bank','Citibank Nigeria','Ecobank Nigeria','Fidelity Bank',
  'First Bank of Nigeria','First City Monument Bank (FCMB)','Globus Bank',
  'Guaranty Trust Bank (GTBank)','Heritage Bank','Keystone Bank',
  'Lotus Bank','Parallex Bank','Polaris Bank','Providus Bank',
  'Stanbic IBTC Bank','Standard Chartered Bank','Sterling Bank',
  'SunTrust Bank','Taj Bank','Titan Trust Bank','Union Bank of Nigeria',
  'United Bank for Africa (UBA)','Unity Bank','Wema Bank','Zenith Bank',
  'Kuda Bank','Opay','PalmPay','Moniepoint','VFD Microfinance Bank',
];

const EMPTY_PAYMENT: PaymentSettings = {
  bankName: '', accountName: '', accountNumber: '', bankCode: '', additionalInfo: '',
};

// ── Component ─────────────────────────────────────────────────────────────────
export default function AdvertSettings() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [payment, setPayment] = useState<PaymentSettings>(EMPTY_PAYMENT);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editingPlan, setEditingPlan] = useState<string | null>(null);

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 4000);
  };

  // ── Load payment settings ──────────────────────────────────────────────────
  const { data: paymentData } = useQuery({
    queryKey: ['payment-settings'],
    queryFn: () => api.get('/adverts/payment-settings').then(r => r.data),
  });

  useEffect(() => {
    if (paymentData && typeof paymentData === 'object') {
      setPayment({
        bankName:       String(paymentData.bankName       ?? ''),
        accountName:    String(paymentData.accountName    ?? ''),
        accountNumber:  String(paymentData.accountNumber  ?? ''),
        bankCode:       String(paymentData.bankCode        ?? ''),
        additionalInfo: String(paymentData.additionalInfo  ?? ''),
      });
    }
  }, [paymentData]);

  // ── Load plan settings ─────────────────────────────────────────────────────
  const { data: planData } = useQuery({
    queryKey: ['plan-settings'],
    queryFn: () => api.get('/adverts/plan-settings').then(r => r.data),
  });

  useEffect(() => {
    if (planData?.plans && Array.isArray(planData.plans) && planData.plans.length > 0) {
      setPlans(planData.plans.map((p: Plan) => ({
        id:       String(p.id ?? Math.random()),
        label:    String(p.label ?? ''),
        price:    Number(p.price ?? 0),
        popular:  Boolean(p.popular),
        badge:    String(p.badge ?? (p.popular ? 'Most Popular' : '')),
        features: Array.isArray(p.features) ? p.features.map(String).filter(Boolean) : [],
      })));
    }
  }, [planData]);

  // ── Mutations ──────────────────────────────────────────────────────────────
  const savePayment = useMutation({
    mutationFn: () => api.put('/adverts/payment-settings', payment).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payment-settings'] }); showMsg('Payment details saved!', 'success'); },
    onError:   () => showMsg('Failed to save payment details.', 'error'),
  });

  const savePlans = useMutation({
    mutationFn: () => api.put('/adverts/plan-settings', { plans }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['plan-settings'] }); showMsg('Plans saved! Changes are live.', 'success'); },
    onError:   () => showMsg('Failed to save plans.', 'error'),
  });

  // ── Plan helpers ───────────────────────────────────────────────────────────
  const updatePlanField = (id: string, field: keyof Plan, value: unknown) =>
    setPlans(ps => ps.map(p => p.id === id ? { ...p, [field]: value } : p));

  const updateFeature = (id: string, i: number, val: string) =>
    setPlans(ps => ps.map(p => p.id === id
      ? { ...p, features: p.features.map((f, j) => j === i ? val : f) }
      : p));

  const addFeature = (id: string) =>
    setPlans(ps => ps.map(p => p.id === id
      ? { ...p, features: [...p.features, ''] }
      : p));

  const removeFeature = (id: string, i: number) =>
    setPlans(ps => ps.map(p => p.id === id
      ? { ...p, features: p.features.filter((_, j) => j !== i) }
      : p));

  const addPlan = () => {
    const newId = `plan-${Date.now()}`;
    setPlans(ps => [...ps, { id: newId, label: 'New Plan', price: 0, popular: false, badge: '', features: ['Feature 1'] }]);
    setEditingPlan(newId);
  };

  const deletePlan = (id: string) => {
    setPlans(ps => ps.filter(p => p.id !== id));
    if (editingPlan === id) setEditingPlan(null);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Advert Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure payment details and advertising plan prices</p>
      </div>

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
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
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
              <select
                value={payment.bankName}
                onChange={e => setPayment(p => ({ ...p, bankName: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                <option value="">Select your bank…</option>
                {NIGERIAN_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <input
                value={payment.bankName}
                onChange={e => setPayment(p => ({ ...p, bankName: e.target.value }))}
                placeholder="Or type bank name…"
                className="mt-2 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Account Name *</label>
              <input
                value={payment.accountName}
                onChange={e => setPayment(p => ({ ...p, accountName: e.target.value }))}
                placeholder="SoroKwuGana Blog"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Account Number *</label>
              <input
                value={payment.accountNumber}
                onChange={e => setPayment(p => ({ ...p, accountNumber: e.target.value }))}
                placeholder="0123456789"
                maxLength={10}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Sort Code (optional)</label>
              <input
                value={payment.bankCode}
                onChange={e => setPayment(p => ({ ...p, bankCode: e.target.value }))}
                placeholder="e.g. 058152052"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Additional Instructions</label>
              <input
                value={payment.additionalInfo}
                onChange={e => setPayment(p => ({ ...p, additionalInfo: e.target.value }))}
                placeholder="e.g. Use business name as reference"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>
          </div>

          {/* Preview */}
          {payment.accountNumber && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
              <p className="text-xs font-black text-emerald-700 mb-3">👁 Advertiser preview after approval:</p>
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
            </div>
          )}

          <button
            onClick={() => savePayment.mutate()}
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
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <span className="text-xl">📋</span>
            </div>
            <div>
              <h2 className="text-base font-black text-gray-900">Advertising Plans</h2>
              <p className="text-xs text-gray-400">Set prices, badges and features</p>
            </div>
          </div>
          <button onClick={addPlan}
            className="bg-gray-900 text-white font-bold text-sm px-4 py-2 rounded-xl hover:bg-gray-800 transition-colors">
            + Add Plan
          </button>
        </div>

        {plans.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-400 mb-3">No plans yet.</p>
            <button onClick={addPlan}
              className="btn-primary text-sm py-2.5 px-5 inline-flex">
              + Create your first plan
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {plans.map(plan => (
              <div key={plan.id} className={`border-2 rounded-2xl p-5 transition-all ${
                editingPlan === plan.id ? 'border-[#6C63FF] bg-[#6C63FF]/3' : 'border-gray-200'
              }`}>

                {/* Plan header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-black text-gray-900 text-lg">{plan.label || 'Unnamed Plan'}</span>
                    <span className="font-black gradient-text text-xl">{formatNGN(plan.price)}</span>
                    {plan.badge && (
                      <span className="text-xs font-black bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white px-2.5 py-1 rounded-full">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingPlan(editingPlan === plan.id ? null : plan.id)}
                      className={`text-xs font-bold px-4 py-2 rounded-xl transition-colors ${
                        editingPlan === plan.id ? 'bg-[#6C63FF] text-white' : 'bg-[#6C63FF]/10 text-[#6C63FF] hover:bg-[#6C63FF]/20'
                      }`}>
                      {editingPlan === plan.id ? '✓ Done' : 'Edit'}
                    </button>
                    <button onClick={() => deletePlan(plan.id)}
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

                      {/* Plan Name */}
                      <div>
                        <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Plan Name *</label>
                        <input
                          type="text"
                          value={plan.label}
                          onChange={e => updatePlanField(plan.id, 'label', e.target.value)}
                          placeholder="e.g. Gold — 3 Months"
                          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
                      </div>

                      {/* Price */}
                      <div>
                        <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Price (₦) *</label>
                        <input
                          type="number"
                          value={plan.price}
                          min={0}
                          onChange={e => updatePlanField(plan.id, 'price', Number(e.target.value))}
                          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
                        <p className="text-xs text-gray-400 mt-1">{formatNGN(plan.price)}</p>
                      </div>

                      {/* Badge */}
                      <div className="sm:col-span-2">
                        <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">
                          Badge / Tag <span className="text-gray-400 font-normal">(shown on the plan card)</span>
                        </label>
                        <select
                          value={plan.badge}
                          onChange={e => updatePlanField(plan.id, 'badge', e.target.value)}
                          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                          {BADGE_OPTIONS.map(b => (
                            <option key={b.value} value={b.value}>{b.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Features */}
                    <div>
                      <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-2">Plan Features</label>
                      <div className="space-y-2">
                        {plan.features.map((f, i) => (
                          <div key={`${plan.id}-f-${i}`} className="flex gap-2 items-center">
                            <span className="text-emerald-500 font-black flex-shrink-0">✓</span>
                            <input
                              type="text"
                              value={f}
                              onChange={e => updateFeature(plan.id, i, e.target.value)}
                              placeholder="e.g. 2 banner ads"
                              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
                            <button onClick={() => removeFeature(plan.id, i)}
                              className="text-red-400 hover:text-red-600 text-lg font-bold px-1 flex-shrink-0">×</button>
                          </div>
                        ))}
                        <button onClick={() => addFeature(plan.id)}
                          className="text-xs font-bold text-[#6C63FF] hover:underline">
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
