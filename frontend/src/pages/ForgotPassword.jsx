import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { BRAND } from '../config/brand';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = email.trim();
    if (!emailRegex.test(trimmed)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    setSubmitting(true);
    setStatus({ type: null, message: '' });
    try {
      const data = await api.post(
        '/api/auth/forgotpassword',
        { email: trimmed },
        { auth: false }
      );
      setStatus({
        type: 'success',
        message: data.message || 'If an account exists for this email, a reset link has been sent.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Something went wrong. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-28 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">
      <div className="w-full max-w-md rounded-2xl border border-emerald-800/60 bg-slate-950/70 p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-white mb-2">Forgot password</h1>
        <p className="text-emerald-100/70 text-sm mb-6">
          Enter the email you registered with. We will send you a link to set a new password.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-sm text-emerald-100/80 mb-1">
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-emerald-700 bg-emerald-900/40 px-4 py-3 text-white placeholder-emerald-300/60 focus:border-lime-300 focus:outline-none"
              placeholder="you@example.com"
            />
          </div>

          {status.message && (
            <p
              role="status"
              className={status.type === 'error' ? 'text-sm text-red-400' : 'text-sm text-lime-300'}
            >
              {status.message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-gradient-to-r from-emerald-500 to-lime-300 py-3 font-semibold text-emerald-950 disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-emerald-100/70">
          Remembered it?{' '}
          <Link to="/login" className="text-lime-300 hover:text-lime-200 underline">
            Back to login
          </Link>
        </p>
        <p className="mt-4 text-center text-xs text-emerald-100/50">
          Need help? Email {BRAND.email} or WhatsApp {BRAND.whatsappDisplay}.
        </p>
      </div>
    </div>
  );
}
