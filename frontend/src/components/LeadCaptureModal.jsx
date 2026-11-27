import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { submitLead, buildWhatsAppLeadUrl } from '../services/leadsApi';

const STORAGE_DISMISS = 'digicore_lead_popup_dismissed';
const STORAGE_SUBMITTED = 'digicore_lead_popup_submitted';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LeadCaptureModal() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);
  const [consent, setConsent] = useState(false);
  const submitLockRef = useRef(false);

  const isSuppressed =
    typeof window !== 'undefined' &&
    (localStorage.getItem(STORAGE_DISMISS) === '1' ||
      localStorage.getItem(STORAGE_SUBMITTED) === '1');

  const isAdminRoute = pathname.startsWith('/admin');

  const tryShow = useCallback(() => {
    if (isAdminRoute || isSuppressed) return;
    setVisible(true);
  }, [isAdminRoute, isSuppressed]);

  // Never on phones or touch-only screens: a full-screen popup there blocks the page.
  const isMobileOrTouch =
    typeof window !== 'undefined' &&
    (window.matchMedia('(max-width: 767px)').matches || window.matchMedia('(pointer: coarse)').matches);

  useEffect(() => {
    if (isAdminRoute || isSuppressed || isMobileOrTouch) return undefined;
    // Wait 20 seconds, so visitors have time to look around first
    const t = window.setTimeout(() => tryShow(), 20000);
    return () => window.clearTimeout(t);
  }, [isAdminRoute, isSuppressed, isMobileOrTouch, tryShow]);

  useEffect(() => {
    if (isAdminRoute || isSuppressed || isMobileOrTouch) return undefined;

    const onMouseLeave = (e) => {
      if (e.clientY <= 12) tryShow();
    };

    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    return () =>
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
  }, [isAdminRoute, isSuppressed, isMobileOrTouch, tryShow]);

  const validate = () => {
    const next = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Please enter your name';
    }
    const p = phone.replace(/\s+/g, '');
    if (p.length < 10) {
      next.phone = 'Enter a valid phone number';
    }
    if (!email.trim() || !emailRegex.test(email.trim())) {
      next.email = 'Enter a valid email';
    }
    if (!consent) {
      next.consent = 'Please tick the consent box to continue';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleClose = () => {
    setVisible(false);
    localStorage.setItem(STORAGE_DISMISS, '1');
    setSuccess(false);
    setName('');
    setPhone('');
    setEmail('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;
    if (submitLockRef.current || submitting) return;
    submitLockRef.current = true;
    setSubmitting(true);
    try {
      await submitLead({
        name: name.trim(),
        phone: phone.replace(/\s+/g, ''),
        email: email.trim(),
        source: 'popup',
        interest: '',
        message: '',
        city: '',
        consent: true,
      });
      setSuccess(true);
      localStorage.setItem(STORAGE_SUBMITTED, '1');
    } catch (err) {
      setFormError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  if (!visible || isAdminRoute) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-popup-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50 p-6 shadow-2xl shadow-emerald-900/20">
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          aria-label="Close"
        >
          <X size={22} />
        </button>

        {success ? (
          <>
            <h2
              id="lead-popup-title"
              className="pr-10 text-2xl font-bold tracking-tight text-slate-900"
            >
              You&apos;re all set
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Thanks — our team will reach out shortly.
            </p>
            <a
              href={buildWhatsAppLeadUrl({
                name: name.trim(),
                interest: 'Website popup',
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 block w-full rounded-xl bg-[#25D366] py-3.5 text-center text-sm font-bold text-white shadow-lg transition-opacity hover:opacity-95"
            >
              Chat on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleClose}
              className="mt-3 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </>
        ) : (
          <>
            <h2
              id="lead-popup-title"
              className="pr-10 text-2xl font-bold tracking-tight text-slate-900"
            >
              Get course &amp; software details
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Share your details and the Digi Wealth team will send you information about our courses and software.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="lead-name" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Name
                </label>
                <input
                  id="lead-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm transition-shadow focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="Your full name"
                  autoComplete="name"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="lead-phone" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Phone number
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm transition-shadow focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="+91 ..."
                  autoComplete="tel"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="lead-email" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Email
                </label>
                <input
                  id="lead-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm transition-shadow focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="lead-consent" className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                  <input
                    id="lead-consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300"
                  />
                  <span>
                    I agree that Digi Wealth may contact me by phone, WhatsApp or email about its courses and software,
                    as described in the Privacy Policy. I can withdraw this at any time.
                  </span>
                </label>
                {errors.consent && (
                  <p className="mt-1 text-xs text-red-600">{errors.consent}</p>
                )}
              </div>

              {formError && (
                <p className="text-sm text-red-600">{formError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-lime-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/30 transition-transform hover:scale-[1.01] disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Request information'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default LeadCaptureModal;
