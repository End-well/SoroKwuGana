import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Settings() {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '' });
  const [security, setSecurity] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileStatus, setProfileStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [securityStatus, setSecurityStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [profileMsg, setProfileMsg] = useState('');
  const [securityMsg, setSecurityMsg] = useState('');

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatus('loading');
    try {
      const { data } = await api.patch('/auth/profile', profile);
      // Backend returns user document directly, not wrapped in { user: ... }
      setUser(data);
      setProfileStatus('success');
      setProfileMsg('Profile updated successfully.');
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } } };
      setProfileStatus('error');
      setProfileMsg(e2?.response?.data?.message ?? 'Failed to update profile.');
    }
  };

  const handleSecuritySave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (security.newPassword !== security.confirmPassword) {
      setSecurityStatus('error'); setSecurityMsg('Passwords do not match.');
      return;
    }
    setSecurityStatus('loading');
    try {
      // Password change goes through /auth/profile with { password, currentPassword }
      await api.patch('/auth/profile', {
        password: security.newPassword,
        currentPassword: security.currentPassword,
      });
      setSecurityStatus('success');
      setSecurityMsg('Password changed successfully.');
      setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } } };
      setSecurityStatus('error');
      setSecurityMsg(e2?.response?.data?.message ?? 'Failed to change password.');
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-black text-gray-900 mb-6">Settings</h1>

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
        <h2 className="text-base font-black text-gray-900 mb-4">Profile</h2>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Full Name</label>
            <input
              value={profile.name}
              onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              placeholder="your@email.com"
            />
          </div>
          {profileStatus !== 'idle' && (
            <p className={`text-sm font-semibold ${profileStatus === 'success' ? 'text-emerald-600' : 'text-red-500'}`}>
              {profileMsg}
            </p>
          )}
          <button
            type="submit"
            disabled={profileStatus === 'loading'}
            className="bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {profileStatus === 'loading' ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>

      {/* Security */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-black text-gray-900 mb-4">Change Password</h2>
        <form onSubmit={handleSecuritySave} className="space-y-4">
          {[
            { label: 'Current Password', key: 'currentPassword', placeholder: '••••••••' },
            { label: 'New Password',     key: 'newPassword',     placeholder: 'Min 8 characters' },
            { label: 'Confirm Password', key: 'confirmPassword', placeholder: 'Repeat new password' },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs font-black text-gray-500 uppercase tracking-wider block mb-1.5">{f.label}</label>
              <input
                type="password"
                value={(security as Record<string, string>)[f.key]}
                onChange={e => setSecurity(s => ({ ...s, [f.key]: e.target.value }))}
                required
                placeholder={f.placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              />
            </div>
          ))}
          {securityStatus !== 'idle' && (
            <p className={`text-sm font-semibold ${securityStatus === 'success' ? 'text-emerald-600' : 'text-red-500'}`}>
              {securityMsg}
            </p>
          )}
          <button
            type="submit"
            disabled={securityStatus === 'loading'}
            className="bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-6 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {securityStatus === 'loading' ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
