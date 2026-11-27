import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';

const MIN_PASSWORD_LENGTH = 8;

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const data = await api.put(`/api/auth/resetpassword/${encodeURIComponent(token)}`, { password }, { auth: false });
      if (data.token) {
        // Signs the user in, the same way login does
        localStorage.setItem('token', data.token);
      }
      setDone(true);
      // Full load so the auth context picks up the new session
      window.setTimeout(() => window.location.assign('/my-courses'), 1500);
    } catch (err) {
      setError(err.message || 'This reset link is invalid or has expired. Please request a new one.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-28 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-3">Password updated</h1>
          <p className="text-emerald-100/70">You are signed in. Taking you to your courses…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-28 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">
      <div className="w-full max-w-md rounded-2xl border border-emerald-800/60 bg-slate-950/70 p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-white mb-2">Set a new password</h1>
        <p className="text-emerald-100/70 text-sm mb-6">Choose a new password for your account.</p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="new-password" className="block text-sm text-emerald-100/80 mb-1">New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-emerald-700 bg-emerald-900/40 px-4 py-3 text-white focus:border-lime-300 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="block text-sm text-emerald-100/80 mb-1">Confirm new password</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full rounded-lg border border-emerald-700 bg-emerald-900/40 px-4 py-3 text-white focus:border-lime-300 focus:outline-none"
            />
          </div>

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-gradient-to-r from-emerald-500 to-lime-300 py-3 font-semibold text-emerald-950 disabled:opacity-60"
          >
            {submitting ? 'Saving…' : 'Save new password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-emerald-100/70">
          Link expired?{' '}
          <Link to="/forgot-password" className="text-lime-300 hover:text-lime-200 underline">
            Request a new one
          </Link>
        </p>
      </div>
    </div>
  );
}
