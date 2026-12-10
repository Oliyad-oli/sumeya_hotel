import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, Globe, ShieldCheck, KeyRound } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';

const DEMO_ACCOUNTS = [
  {
    label: 'Guest',
    email: 'guest@sumeyahotel.et',
    roleDesc: 'Browse, book & manage stays',
  },
  {
    label: 'Cashier',
    email: 'cashier@sumeyahotel.et',
    roleDesc: 'Billing, charges & receipts',
  },
  {
    label: 'Manager',
    email: 'manager@sumeyahotel.et',
    roleDesc: 'Occupancy, KPIs & operations',
  },
  {
    label: 'Admin',
    email: 'admin@sumeyahotel.et',
    roleDesc: 'Hotel governance, rooms & pricing',
  },
];

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, registerGuest, authLoading } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('guest@sumeyahotel.et');
  const [password, setPassword] = useState('Sumeya@2026');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+251 91 ');
  const [nationality, setNationality] = useState('Ethiopia');
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'login') {
      const res = await login(email, password);
      if (!res.ok) setError(res.error || 'Sign in failed.');
    } else {
      const res = await registerGuest({ name, email, phone, nationality, password });
      if (!res.ok) setError(res.error || 'Registration failed.');
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string) => {
    setError(null);
    setMode('login');
    setEmail(demoEmail);
    setPassword('Sumeya@2026');
    const res = await login(demoEmail, 'Sumeya@2026');
    if (!res.ok) setError(res.error || 'Sign in failed.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#0F3D3E] text-white px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#E2BE5B] tracking-wide">
              Sumeya Hotel · Harar
            </p>
            <h2 id="auth-modal-title" className="text-2xl font-serif font-semibold mt-0.5">
              {mode === 'login' ? 'Sign In to Your Account' : 'Create Guest Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close authentication modal"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-[#0F3D3E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-[#0F3D3E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register as Guest
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Selamawit Tadesse"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F3D3E]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F3D3E]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nationality
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F3D3E]"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F3D3E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F3D3E]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {authLoading
                ? 'Signing In...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Guest Account'}
            </button>
          </form>

          {/* Quick Guest & Team Access */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2.5">
              <KeyRound className="w-4 h-4 text-[#C59B27]" />
              <span>Quick Sign-In (Guests &amp; Hotel Team)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  disabled={authLoading}
                  onClick={() => void handleQuickDemoLogin(acc.email)}
                  className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-[#C59B27] hover:bg-amber-50/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F3D3E]">{acc.label} Account</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27]" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">{acc.roleDesc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
