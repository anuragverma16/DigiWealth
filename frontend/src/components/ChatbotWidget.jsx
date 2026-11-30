import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send } from 'lucide-react';
import { submitLead, buildWhatsAppLeadUrl } from '../services/leadsApi';

const INTEREST_OPTIONS = ['Courses', 'Software'];

const INITIAL_BOT =
  'Hi 👋 Welcome to Digi Wealth. What is your name?';

const emptyForm = () => ({
  name: '',
  phone: '',
  interest: '',
  city: '',
});

function ChatbotWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState('idle');
  const [input, setInput] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const [typing, setTyping] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const listEndRef = useRef(null);
  const inputRef = useRef(null);
  const submitOnceRef = useRef(false);
  const formDataRef = useRef(formData);
  formDataRef.current = formData;

  const scrollToBottom = () => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing, open]);

  useEffect(() => {
    if (open && step !== 'idle' && step !== 'done') {
      inputRef.current?.focus();
    }
  }, [open, step]);

  const pushBot = useCallback((text) => {
    setMessages((m) => [
      ...m,
      { id: `b-${Date.now()}-${Math.random()}`, role: 'bot', text },
    ]);
  }, []);

  const pushUser = useCallback((text) => {
    setMessages((m) => [
      ...m,
      { id: `u-${Date.now()}-${Math.random()}`, role: 'user', text },
    ]);
  }, []);

  const withTyping = useCallback(async (fn) => {
    setTyping(true);
    await new Promise((r) => setTimeout(r, 700));
    setTyping(false);
    fn();
  }, []);

  const startConversation = useCallback(() => {
    setMessages([]);
    setFormData(emptyForm());
    submitOnceRef.current = false;
    setStep('name');
    setInput('');
    pushBot(INITIAL_BOT);
  }, [pushBot]);

  const handleOpen = () => {
    setOpen(true);
    if (step === 'idle' || step === 'done') {
      startConversation();
    }
  };

  const resetChat = () => {
    startConversation();
  };

  const closePanel = () => {
    setOpen(false);
  };

  const handleSendText = async () => {
    const trimmed = input.trim();
    if (!trimmed || submitting || step === 'done' || step === 'interest') return;

    if (step === 'name') {
      if (trimmed.length < 2) {
        pushBot('Please enter your name.');
        return;
      }
      pushUser(trimmed);
      setInput('');
      setFormData((prev) => ({ ...prev, name: trimmed }));
      await withTyping(() => {
        pushBot('What is your phone number?');
        setStep('phone');
      });
      return;
    }

    if (step === 'phone') {
      const p = trimmed;
      if (!/^\d{10}$/.test(p)) {
        pushBot('Please enter a valid 10-digit phone number.');
        return;
      }
      pushUser(trimmed);
      setInput('');
      setFormData((prev) => ({ ...prev, phone: p }));
      await withTyping(() => {
        pushBot('What are you interested in?');
        setStep('interest');
      });
      return;
    }

    if (step === 'city') {
      if (trimmed.length < 2) {
        pushBot('Please enter your city.');
        return;
      }
      if (submitOnceRef.current) return;
      submitOnceRef.current = true;

      pushUser(trimmed);
      setInput('');

      const snapshot = {
        ...formDataRef.current,
        city: trimmed,
      };
      setFormData(snapshot);

      setSubmitting(true);
      setTyping(true);
      try {
        const fd = snapshot;
        await submitLead({
          name: fd?.name ?? '',
          phone: fd?.phone ?? '',
          email: '',
          source: 'chatbot',
          interest: fd?.interest ?? '',
          message: '',
          city: fd?.city ?? '',
          consent: false, // no explicit consent step in this chat yet
        });
        setTyping(false);
        pushBot(
          'Thank you! Our team will contact you shortly on WhatsApp.'
        );
        setStep('done');
      } catch (e) {
        setTyping(false);
        submitOnceRef.current = false;
        pushBot(
          e?.message ||
            'Something went wrong. Please try again or use WhatsApp below.'
        );
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleInterestPick = async (option) => {
    if (step !== 'interest' || submitting) return;
    pushUser(option);
    setFormData((prev) => ({ ...prev, interest: option }));
    await withTyping(() => {
      pushBot('Your city?');
      setStep('city');
    });
  };

  const waHref = buildWhatsAppLeadUrl({
    name: formData?.name,
    interest: formData?.interest,
  });

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : handleOpen())}
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 transition-transform hover:scale-105 md:bottom-6 md:right-6"
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        {open ? <X size={26} /> : <MessageCircle size={28} className="fill-white" />}
      </button>

      {open && (
        <div
          className="fixed bottom-24 right-5 z-[59] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-emerald-800/80 bg-[#0a1628] shadow-2xl shadow-black/50 transition-all duration-300 ease-out md:bottom-28 md:right-6 md:max-w-md"
          style={{ maxHeight: 'min(560px, 85vh)' }}
        >
          <div className="flex items-center justify-between border-b border-emerald-900/60 bg-gradient-to-r from-emerald-900/90 to-slate-900/90 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/20 text-[#25D366]">
                <MessageCircle size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Digi Wealth</p>
                <p className="text-xs text-emerald-200/70">We typically reply in minutes</p>
              </div>
            </div>
            <button
              type="button"
              onClick={closePanel}
              className="rounded-lg p-1.5 text-emerald-200/80 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-3 mt-3 block rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 px-3 py-2.5 text-center text-sm font-semibold text-[#25D366] transition-colors hover:bg-[#25D366]/20"
          >
            Chat with us on WhatsApp
          </a>

          <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex transition-opacity duration-200 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'rounded-br-md bg-emerald-600 text-white'
                      : 'rounded-bl-md bg-slate-800 text-emerald-50'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start transition-opacity duration-200">
                <div className="rounded-2xl rounded-bl-md bg-slate-800 px-4 py-3">
                  <span className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400/80 [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400/80 [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400/80" />
                  </span>
                </div>
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {step === 'interest' && (
            <div className="border-t border-emerald-900/50 px-3 py-2">
              <div className="grid grid-cols-1 gap-2">
                {INTEREST_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleInterestPick(opt)}
                    disabled={submitting || typing}
                    className="rounded-xl border border-emerald-700/50 bg-emerald-950/50 py-2.5 text-sm font-medium text-emerald-100 transition-colors hover:border-lime-400/50 hover:bg-emerald-900/40 disabled:opacity-50"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step !== 'interest' && step !== 'done' && step !== 'idle' && (
            <form
              className="border-t border-emerald-900/50 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendText();
              }}
            >
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type={step === 'phone' ? 'tel' : 'text'}
                  value={input}
                  onChange={(e) =>
                    setInput(
                      step === 'phone'
                        ? e.target.value.replace(/\D/g, '').slice(0, 10)
                        : e.target.value
                    )
                  }
                  inputMode={step === 'phone' ? 'numeric' : undefined}
                  maxLength={step === 'phone' ? 10 : undefined}
                  placeholder={
                    step === 'phone'
                      ? '10-digit phone number'
                      : step === 'city'
                        ? 'Your city'
                        : 'Type your name...'
                  }
                  disabled={submitting || typing}
                  className="min-w-0 flex-1 rounded-xl border border-emerald-800/60 bg-slate-900/80 px-3 py-2.5 text-sm text-white placeholder:text-emerald-200/40 focus:border-lime-400/60 focus:outline-none focus:ring-1 focus:ring-lime-400/40 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={submitting || typing || !input.trim()}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-500 disabled:opacity-40"
                  aria-label="Send"
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="space-y-2 border-t border-emerald-900/50 p-3">
              <a
                href={buildWhatsAppLeadUrl({
                  name: formData?.name,
                  interest: formData?.interest,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full rounded-xl bg-[#25D366] py-2.5 text-center text-sm font-bold text-white transition-opacity hover:opacity-95"
              >
                Continue on WhatsApp
              </a>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resetChat}
                  className="flex-1 rounded-xl border border-emerald-700/50 py-2.5 text-sm font-medium text-emerald-200 hover:bg-emerald-900/30"
                >
                  Start over
                </button>
                <button
                  type="button"
                  onClick={closePanel}
                  className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-2.5 text-sm font-semibold text-emerald-950"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default ChatbotWidget;
