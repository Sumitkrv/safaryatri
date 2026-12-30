// Protected Admin Sign-In Page (/admin/login — Phase 18).
// Uses real server-side HttpOnly session cookies via POST /api/admin/auth/login.
// Zero hardcoded credentials or client-side auth bypasses.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, Loader2 } from 'lucide-react';
import { adminApi } from '../services/adminService.js';
import { ROUTES } from '../config/routes.js';
import { LOGO_MARK_SRC } from '../config/navigation.js';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await adminApi.login(email.trim(), password);
      navigate(ROUTES.ADMIN, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B2722] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#F8F5EF] border border-[#E7BE7B]/40 p-7 sm:p-9 shadow-[0_28px_60px_-16px_rgba(0,0,0,0.45)] space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <img
            src={LOGO_MARK_SRC}
            alt="Safar Hamara"
            className="w-12 h-12 rounded-full object-cover border border-[#E7BE7B]/60"
          />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#983E25]">
              Staff Workspace
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#172822] mt-1" style={{ fontFamily: 'var(--font-display)' }}>
              Lead Management Sign In
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
              Work Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FFFDFA] border border-[#D9D5CC] text-sm text-[#172822] focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/15"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FFFDFA] border border-[#D9D5CC] text-sm text-[#172822] focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/15"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-[#FAEDEC] border border-[#E4BFBC] p-3 text-xs font-semibold text-[#A2302B] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] rounded-full bg-[#123D36] hover:bg-[#0B2722] disabled:opacity-60 text-[#F8F5EF] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Lock className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />}
            {submitting ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E4DFD5] text-center space-y-2">
          <p className="text-[11px] text-[#566A62]">
            Protected by HttpOnly signed sessions, rate limiting, and server-side RBAC.
          </p>
          <Link to={ROUTES.HOME} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123D36] hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Return to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
