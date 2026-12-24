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
  features: string[];
}

const DEFAULT_PLANS: Plan[] = [
  { id: '1month',  label: '1 Month',  price: 15000,  features: ['1 banner ad', 'Standard placement', 'Basic analytics'] },
  { id: '6months', label: '6 Months', price: 75000,  features: ['2 banner ads', 'Premium placement', 'Full analytics', '10% discount'] },
  { id: '1year',   label: '1 Year',   price: 120000, features: ['3 banner ads', 'Top placement + sponsored posts', 'Full analytics', '33% discount'] },
];

function formatNGN(n: number) { return `₦${n.toLocaleString('en-NG')}`; }

export default function AdvertSettings() {
  const qc = useQueryClient();

  // ── Payment Settings ───────────────────────────────────────────────────────
  const [payment, setPayment] = useState<PaymentSettings>({
    bankName: '', accountName: '', accountNumber: '', bankCode: '', additionalInfo: '',
  });
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [paymentMsg, setPaymentMsg] = useState('');

  const { data: paymentData } = useQuery({
    queryKey: ['payment-settings'],
    queryFn: () => api.get('/adverts/payment-settings').then(r => r.data),
  });

  useEffect(() => {
    if (paymentData) {
      setPayment({
        bankName: paymentData.bankName ?? '',
        accountName: paymentData.accountName ?? '',
        accountNumber: paymentData.accountNumber ?? '',
        bankCode: paymentData.bankCode ?? '',
        additionalInfo: paymentData.additionalInfo ?? '',
      });
    }
  }, [paymentData]);

  const savePaymentMutation = useMutation({
    mutationFn: () => api.put('/adverts/payment-settings', payment).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payment-settings'] });
      setPaymentStatus('success');
      setPaymentMsg('Payment settings saved successfully.');
      setTimeout(() => setPaymentStatus('idle'), 3000);
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } };
      setPaymentStatus('error');
      setPaymentMsg(e?.response?.data?.message ?? 'Failed to save.');
    },
  });

  // ── Plans (local state — displayed on the advertise page) ──────────────────
  const [plans, setPlans] = useState<Plan[]>(DEFAULT_PLANS);
  const [editingPlan, setEditingPlan] = useState<string | null>(null);

  const updatePlanPrice = (id: string, price: number) => {
    setPlans(ps => ps.map(p => p.id === id ? { ...p, price } : p));
  };

  const updatePlanFeature = (id: string, idx: number, value: string) => {
    setPlans(ps => ps.map(p => p.id === id
      ? { ...p, features: p.features.map((f, i) => i === idx ? value : f) }
      : p
    ));
  };

  const addFeature = (id: string) => {
    setPlans(ps => ps.map(p => p.id === id
      ? { ...p, features: [...p.features, ''] }
      : p
    ));
  };

  const removeFeature = (id: string, idx: number) => {
    setPlans(ps => ps.map(p => p.id === id
      ? { ...p, features: p.features.filter((_, i) => i !== idx) }
      : p
    ));
  };

  const savePlans = async () => {
    // Save plans to backend settings endpoint
    try {
      await api.put('/adverts/plan-settings', { plans });
      setPaymentStatus('success');
      setPaymentMsg('Plans updated! Redeploy frontend to reflect price changes.');
      setTimeout(() => setPaymentStatus('idle'), 4000);
    } catch {
      // Plan settings endpoint may not exist yet — show instructions
      setPaymentStatus('error');
      setPaymentMsg('To update prices, contact your developer or update frontend/src/user/pages/Advertise.tsx');
    }
  };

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

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Advert Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure payment details and advertising plans</p>
      </div>

      {paymentStatus !== 'idle' && (
        <div className={`rounded-xl px-4 py-3 text-sm font-semibold ${
          paymentStatus === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
          paymentStatus === 'error'   ? 'bg-red-50 text-red-600 border border-red-200' :
          'bg-blue-50 text-blue-700 border border-blue-200'
        }`}>
          {paymentMsg}
        </div>
      )}

      {/* ── Payment Settings ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <span className="text-xl">🏦</span>
          </div>
          <div>
            <h2 className="text-base font-black text-gray-900">Payment Details</h2>
            <p className="text-xs text-gray-400">Shown to advertisers after their advert is approved</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Bank Name *</label>
              <select value={payment.bankName}
                onChange={e => setPayment(p => ({ ...p, bankName: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]">
                <option value="">Select bank…</option>
                {NIGERIAN_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <input
                value={payment.bankName}
                onChange={e => setPayment(p => ({ ...p, bankName: e.target.value }))}
                placeholder="Or type bank name…"
                className="mt-2 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Account Name *</label>
              <input value={payment.accountName}
                onChange={e => setPayment(p => ({ ...p, accountName: e.target.value }))}
                placeholder="SoroKwuGana Blog"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Account Number *</label>
              <input value={payment.accountNumber}
                onChange={e => setPayment(p => ({ ...p, accountNumber: e.target.value }))}
                placeholder="0123456789"
                maxLength={10}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>

            <div>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Sort Code (optional)</label>
              <input value={payment.bankCode ?? ''}
                onChange={e => setPayment(p => ({ ...p, bankCode: e.target.value }))}
                placeholder="e.g. 058152052"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Additional Instructions (optional)</label>
            <textarea value={payment.additionalInfo ?? ''}
              onChange={e => setPayment(p => ({ ...p, additionalInfo: e.target.value }))}
              rows={2} placeholder="e.g. Use your business name as payment reference"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none" />
          </div>

          {/* Preview */}
          {payment.accountNumber && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
              <p className="text-xs font-black text-emerald-700 mb-3">Preview — what advertisers will see:</p>
              <div className="grid sm:grid-cols-2 gap-2 text-sm">
                <div><span className="text-emerald-600 text-xs font-semibold">Bank</span><br /><span className="font-bold text-gray-800">{payment.bankName || '—'}</span></div>
                <div><span className="text-emerald-600 text-xs font-semibold">Account Name</span><br /><span className="font-bold text-gray-800">{payment.accountName || '—'}</span></div>
                <div><span className="text-emerald-600 text-xs font-semibold">Account Number</span><br /><span className="font-black text-gray-900 text-lg tracking-wider">{payment.accountNumber || '—'}</span></div>
              </div>
              {payment.additionalInfo && (
                <p className="mt-2 text-xs text-emerald-700">{payment.additionalInfo}</p>
              )}
            </div>
          )}

          <button
            onClick={() => { setPaymentStatus('saving'); savePaymentMutation.mutate(); }}
            disabled={!payment.bankName || !payment.accountName || !payment.accountNumber || savePaymentMutation.isPending}
            className="bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity">
            {savePaymentMutation.isPending ? 'Saving…' : '💾 Save Payment Details'}
          </button>
        </div>
      </div>

      {/* ── Advertising Plans ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <span className="text-xl">📋</span>
          </div>
          <div>
            <h2 className="text-base font-black text-gray-900">Advertising Plans</h2>
            <p className="text-xs text-gray-400">Set prices and features for each plan</p>
          </div>
        </div>

        <div className="space-y-4">
          {plans.map(plan => (
            <div key={plan.id} className="border border-gray-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="font-black text-gray-900">{plan.label}</span>
                  <span className="text-lg font-black gradient-text">{formatNGN(plan.price)}</span>
                </div>
                <button
                  onClick={() => setEditingPlan(editingPlan === plan.id ? null : plan.id)}
                  className="text-xs font-bold text-[#6C63FF] bg-[#6C63FF]/10 hover:bg-[#6C63FF]/20 px-3 py-1.5 rounded-lg transition-colors">
                  {editingPlan === plan.id ? 'Done' : 'Edit'}
                </button>
              </div>

              {editingPlan === plan.id && (
                <div className="space-y-3 mt-3 pt-3 border-t border-gray-100">
                  {/* Price */}
                  <div>
                    <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Price (₦)</label>
                    <input
                      type="number"
                      value={plan.price}
                      onChange={e => updatePlanPrice(plan.id, Number(e.target.value))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                    />
                  </div>

                  {/* Features */}
                  <div>
                    <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-2">Features</label>
                    <div className="space-y-2">
                      {plan.features.map((f, i) => (
                        <div key={i} className="flex gap-2">
                          <input value={f}
                            onChange={e => updatePlanFeature(plan.id, i, e.target.value)}
                            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
                            placeholder="Feature description" />
                          <button onClick={() => removeFeature(plan.id, i)}
                            className="text-red-400 hover:text-red-600 font-bold px-2 transition-colors">✕</button>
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

              {/* Features preview */}
              {editingPlan !== plan.id && (
                <ul className="space-y-1">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="text-emerald-500 font-bold">✓</span> {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-xs text-amber-700 font-semibold">
              ⚠️ Price changes here are saved to the server. The advertise page will reflect updated prices after the next deployment.
            </p>
          </div>

          <button onClick={savePlans}
            className="bg-gray-900 text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:bg-gray-800 transition-colors">
            💾 Save Plan Changes
          </button>
        </div>
      </div>
    </div>
  );
}
