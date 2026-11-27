import { resolveApiUrl } from '../utils/apiBase';

const DEFAULT_WHATSAPP = '919289985183';

/**
 * Unified public lead submission — all forms use this.
 * @param {Object} payload
 * @param {string} payload.name
 * @param {string} payload.phone
 * @param {string} [payload.email]
 * @param {string} payload.source — chatbot | popup | blog | contact | website
 * @param {string} [payload.interest]
 * @param {string} [payload.message]
 * @param {string} [payload.city]
 */
export async function submitLead(payload) {
  const url = resolveApiUrl('/api/leads');
  const body = {
    name: payload?.name ?? '',
    phone: payload?.phone ?? '',
    email: payload?.email ?? '',
    source: payload?.source ?? 'website',
    interest: payload?.interest ?? '',
    message: payload?.message ?? '',
    city: payload?.city ?? '',
    consent: payload?.consent === true,
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Submission failed');
  }
  return data;
}

/**
 * WhatsApp deep link for post-lead CTA (bonus).
 */
export function buildWhatsAppLeadUrl({ name, interest }) {
  const num =
    import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '') || DEFAULT_WHATSAPP;
  const text = `Name:${name || ''},Interest:${interest || ''}`;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}
