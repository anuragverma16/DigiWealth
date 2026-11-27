import { Instagram, Youtube, Send } from 'lucide-react';
import { BRAND } from '../config/brand';

// The approved Digi Wealth social links, shown in the footer and on the contact page.
export const SOCIAL_LINKS = [
  { icon: Instagram, href: BRAND.instagram, label: 'Instagram', hint: BRAND.instagramHandle },
  { icon: Youtube, href: BRAND.youtube, label: 'YouTube', hint: BRAND.youtubeHandle },
  { icon: Send, href: BRAND.telegramChannel, label: 'Telegram', hint: BRAND.telegramHandle },
];

/**
 * @param {'footer' | 'card'} variant  footer: compact icon row. card: icons with labels.
 */
function SocialLinks({ variant = 'footer' }) {
  if (variant === 'card') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {SOCIAL_LINKS.map(({ icon: Icon, href, label, hint }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="group flex items-center gap-3 rounded-xl border border-emerald-800/60 bg-emerald-950/50 p-4 transition-colors hover:border-lime-300/60"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-900/60 text-emerald-300 group-hover:text-lime-300">
              <Icon size={20} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-white">{label}</span>
              <span className="block truncate text-xs text-emerald-200/70">{hint}</span>
            </span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="flex space-x-3">
      {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className="w-11 h-11 rounded-xl bg-emerald-900/40 border border-emerald-800/60 flex items-center justify-center text-emerald-300 hover:bg-gradient-to-r hover:from-emerald-400 hover:to-lime-300 hover:text-emerald-900 transition-all duration-300 hover:scale-110 shadow-sm shadow-emerald-800"
        >
          <Icon size={20} />
        </a>
      ))}
    </div>
  );
}

export default SocialLinks;
