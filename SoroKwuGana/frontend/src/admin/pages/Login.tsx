import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } } };
      setError(e2?.response?.data?.message ?? 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1040] via-[#2d1b69] to-[#1a1040] flex items-center justify-center px-4">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-[#6C63FF]/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-20 w-56 h-56 rounded-full bg-[#FF4D6D]/20 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D] shadow-2xl shadow-purple-500/40 mb-4">
            <span className="text-white font-black text-xl">SK</span>
          </div>
          <h1 className="text-2xl font-black text-white">SoroKwuGana Admin</h1>
          <p className="text-sm text-white/50 mt-1">Sign in to manage your content</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-7 space-y-4">
          <div>
            <label className="text-xs font-black text-white/50 uppercase tracking-wider block mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              placeholder="admin@sorokwugana.com.ng"
            />
          </div>
          <div>
            <label className="text-xs font-black text-white/50 uppercase tracking-wider block mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              placeholder="••••••••"
            />
          </div>
          {error && (
            <div className="bg-red-500/20 border border-red-400/30 rounded-xl px-4 py-2.5">
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-black py-3 rounded-xl hover:opacity-90 disabled:opacity-60 transition-opacity shadow-lg shadow-purple-900/40"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
