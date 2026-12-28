import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';

export interface RegistrationEventInfo {
  title?: string;
  registrationUrl?: string;
  lumaEventId?: string;
}

interface RegistrationModalProps {
  open: boolean;
  toastVisible: boolean;
  event?: RegistrationEventInfo;
  onClose: () => void;
  onSuccess: (eventTitle?: string) => void;
  onDismissToast: () => void;
}

const LUMA_ORIGINS = new Set([
  'https://luma.com',
  'https://www.luma.com',
  'https://lu.ma',
  'https://www.lu.ma',
]);
const LUMA_EVENT_ID_RE = /^evt-[A-Za-z0-9]{6,64}$/;

export function RegistrationModal({
  open,
  toastVisible,
  event,
  onClose,
  onSuccess,
  onDismissToast,
}: RegistrationModalProps) {
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [branchYear, setBranchYear] = useState('');
  const [domain, setDomain] = useState('tech');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const completionHandledRef = useRef(false);

  const lumaEventId =
    event?.lumaEventId && LUMA_EVENT_ID_RE.test(event.lumaEventId.trim())
      ? event.lumaEventId.trim()
      : '';
  const hasLumaEmbed = Boolean(lumaEventId);
  const embedUrl = lumaEventId
    ? `https://luma.com/embed/event/${encodeURIComponent(lumaEventId)}/simple`
    : '';
  const externalUrl = event?.registrationUrl?.startsWith('https://')
    ? event.registrationUrl
    : lumaEventId
      ? `https://luma.com/event/${encodeURIComponent(lumaEventId)}`
      : '';
  const displayTitle = event?.title?.trim() || 'DIY Club Featured Event';

  useEffect(() => {
    if (open) {
      setIframeLoaded(false);
      completionHandledRef.current = false;
    }
  }, [open, embedUrl]);

  const recordLumaCompletion = useCallback(
    async (transactionId?: string) => {
      if (completionHandledRef.current) return;
      completionHandledRef.current = true;
      setSubmitting(true);
      try {
        await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source: 'luma',
            eventId: lumaEventId,
            eventTitle: displayTitle,
            registrationUrl: externalUrl,
            transactionId,
          }),
        });
      } catch {
        // Keep smooth UX even if background logging fails offline.
      } finally {
        setSubmitting(false);
        onClose();
        onSuccess(displayTitle);
      }
    },
    [displayTitle, externalUrl, lumaEventId, onClose, onSuccess],
  );

  // Listen for Luma's cross-origin checkout/registration completion messages.
  useEffect(() => {
    if (!open || !hasLumaEmbed) return;

    const handleMessage = (messageEvent: MessageEvent) => {
      if (!LUMA_ORIGINS.has(messageEvent.origin)) return;
      const data = messageEvent.data as {
        type?: string;
        action?: string;
        event?: string;
        transaction_id?: string;
      } | null;
      if (!data || typeof data !== 'object') return;

      const eventType = String(data.type || data.action || data.event || '').toLowerCase();
      if (
        eventType === 'luma:purchase' ||
        eventType === 'luma:checkout:complete' ||
        eventType === 'luma:registration:complete' ||
        eventType === 'luma:rsvp' ||
        eventType === 'registration_complete'
      ) {
        void recordLumaCompletion(
          typeof data.transaction_id === 'string' ? data.transaction_id : undefined,
        );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [hasLumaEmbed, open, recordLumaCompletion]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'form',
          fullName,
          contact,
          branchYear,
          domain,
          eventTitle: displayTitle,
        }),
      });
    } catch {
      // Keep smooth UX even offline.
    } finally {
      setSubmitting(false);
    }
    setFullName('');
    setContact('');
    setBranchYear('');
    setDomain('tech');
    onClose();
    onSuccess(displayTitle);
  };

  return (
    <>
      {open &&
        (hasLumaEmbed ? (
          /* FULL-SCREEN IN-WEBSITE LUMA REGISTRATION VIEW */
          <div
            id="regModal"
            role="dialog"
            aria-modal="true"
            aria-label={`${displayTitle} Registration`}
            className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-diyDark overflow-hidden"
          >
            {/* Floating Back Button (top-left, no navbar bar) */}
            <button
              type="button"
              onClick={onClose}
              className="fixed top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/20 text-xs font-semibold text-white hover:border-accentCyan hover:bg-slate-800 shadow-xl transition-colors cursor-pointer"
              aria-label="Back to website"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {/* Edge-to-Edge Embedded Luma Form */}
            <div className="relative w-full h-full bg-white">
              {!iframeLoaded && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-diyDark text-slate-200">
                  <Loader2 className="w-8 h-8 animate-spin text-accentCyan" />
                  <p className="text-sm font-medium">Loading event registration form…</p>
                </div>
              )}
              <iframe
                key={embedUrl}
                src={embedUrl}
                title={`${displayTitle} Luma Registration`}
                allow="fullscreen; payment; clipboard-write"
                onLoad={() => setIframeLoaded(true)}
                className={`w-full h-full border-0 transition-opacity duration-300 ${
                  iframeLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          </div>
        ) : (
          /* FALLBACK NATIVE REGISTRATION MODAL (when no Luma ID is configured) */
          <div
            id="regModal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="regModalTitle"
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            <div className="bg-diyCard border border-diyBorder rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
              <button
                type="button"
                onClick={onClose}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Close registration modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-accentCyan/20 text-accentCyan flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="regModalTitle" className="font-display text-lg font-bold text-white">
                    Join DIY Club GHRCEM
                  </h3>
                  <p className="text-xs text-accentCyan">Bootcamp &amp; Fest Registrations</p>
                </div>
              </div>

              <form id="diyRegForm" onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    College Email / WhatsApp No.
                  </label>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Enter college email or WhatsApp number"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Branch &amp; Academic Year
                  </label>
                  <input
                    type="text"
                    required
                    value={branchYear}
                    onChange={(e) => setBranchYear(e.target.value)}
                    placeholder="Enter branch and academic year"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Domain of Interest
                  </label>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
                  >
                    <option value="tech">
                      Technical Innovation (Web, Code, Hackathons, Gaming)
                    </option>
                    <option value="creative">
                      Creative Expression (Mandala, Clay Sculpting, Sketching)
                    </option>
                    <option value="eco">
                      Eco-Sustainability (Trash to Treasure, Upcycling)
                    </option>
                    <option value="events">Events &amp; Mega Fest Operations</option>
                  </select>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 rounded-xl bg-accentCyan text-black font-bold text-xs hover:bg-cyan-300 transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/25 disabled:opacity-60 cursor-pointer"
                  >
                    <span>{submitting ? 'Submitting…' : 'Confirm Registration'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        ))}

      {/* CENTERED REGISTRATION SUCCESS POPUP */}
      {toastVisible && (
        <div
          id="registrationSuccessPopup"
          role="dialog"
          aria-modal="true"
          aria-labelledby="regSuccessTitle"
          className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onDismissToast();
          }}
        >
          <div className="relative w-full max-w-md rounded-3xl border border-emerald-400/40 bg-diyCard p-7 sm:p-8 text-center shadow-2xl shadow-emerald-950/70">
            <button
              type="button"
              onClick={onDismissToast}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800/80 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close success popup"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/15">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h3
              id="regSuccessTitle"
              className="font-display text-2xl font-black text-white tracking-tight"
            >
              Successfully Registered!
            </h3>

            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              You have successfully registered for{' '}
              <span className="font-bold text-accentCyan">{displayTitle}</span>.
            </p>

            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Please check your email for your Luma event pass and confirmation updates from DIY Club GHRCEM.
            </p>

            <button
              type="button"
              onClick={onDismissToast}
              className="mt-6 w-full py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/25 cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </>
  );
}
