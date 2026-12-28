import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface RegistrationEventInfo {
  title?: string;
  registrationUrl?: string;
  lumaEventId?: string;
}

interface RegistrationModalProps {
  open: boolean;
  toastVisible: boolean;
  event?: RegistrationEventInfo;
  isLight?: boolean;
  onClose: () => void;
  onSuccess: (eventTitle?: string) => void;
  onDismissToast: () => void;
  onOpenLogin?: () => void;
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
  isLight = false,
  onClose,
  onSuccess,
  onDismissToast,
  onOpenLogin,
}: RegistrationModalProps) {
  const { profile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [branchYear, setBranchYear] = useState('');
  const [domain, setDomain] = useState('tech');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [helperOpen, setHelperOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const completionHandledRef = useRef(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const profileFields = profile
    ? [
        { key: 'fullName', label: 'Full Name', value: profile.fullName },
        { key: 'email', label: 'Email', value: profile.email },
        { key: 'phone', label: 'Phone', value: profile.phone },
        { key: 'college', label: 'College', value: profile.college },
        { key: 'branch', label: 'Branch', value: profile.branch },
        { key: 'academicYear', label: 'Academic Year', value: profile.academicYear },
        { key: 'memberId', label: 'Member ID', value: profile.memberId },
      ].filter((field) => Boolean(field.value && field.value.trim()))
    : [];

  const handleCopyField = useCallback(async (key: string, value: string) => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        temp.style.pointerEvents = 'none';
        document.body.appendChild(temp);
        temp.select();
        copied = document.execCommand('copy');
        temp.remove();
      } catch {
        copied = false;
      }
    }

    if (!copied) return;
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    setCopiedKey(key);
    copiedTimerRef.current = setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1600);
  }, []);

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
      setHelperOpen(false);
      setCopiedKey(null);
      completionHandledRef.current = false;
      if (profile) {
        setFullName(profile.fullName || '');
        setContact(profile.email || profile.phone || '');
        setBranchYear([profile.branch, profile.academicYear].filter(Boolean).join(' • '));
        setDomain(profile.domain || 'tech');
      }
    }
    return () => {
      if (copiedTimerRef.current) {
        clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = null;
      }
    };
  }, [open, embedUrl, profile]);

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
              className="fixed top-3.5 left-3.5 sm:top-4 sm:left-4 z-[120] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/20 text-xs font-semibold text-[#ffffff] hover:border-accentCyan hover:bg-slate-800 shadow-xl transition-colors cursor-pointer"
              aria-label="Back to website"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {/* Always-Visible Floating "My Details" Button (top-right corner) */}
            <button
              type="button"
              onClick={() => setHelperOpen((prev) => !prev)}
              aria-expanded={helperOpen}
              aria-controls="lumaProfileCopyHelper"
              className={`fixed top-3.5 right-3.5 sm:top-4 sm:right-4 z-[120] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-md border text-xs font-semibold shadow-xl transition-colors cursor-pointer ${
                helperOpen
                  ? isLight
                    ? 'bg-cyan-600 border-cyan-500 text-[#ffffff]'
                    : 'bg-accentCyan border-cyan-300 text-black'
                  : isLight
                    ? 'bg-white/95 border-amber-900/20 text-[#14142b] hover:border-cyan-600'
                    : 'bg-slate-900/90 border-white/20 text-[#ffffff] hover:border-accentCyan'
              }`}
            >
              {helperOpen ? (
                <X className="w-4 h-4 shrink-0" />
              ) : (
                <UserRound
                  className={`w-4 h-4 shrink-0 ${isLight ? 'text-cyan-700' : 'text-accentCyan'}`}
                />
              )}
              <span>My Details</span>
            </button>

            {/* Collapsible One-Tap Copy Helper Card */}
            {helperOpen && (
              <>

                <aside
                  id="lumaProfileCopyHelper"
                  aria-label="Copy profile details for Luma form"
                  className={`fixed z-[120] inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-auto sm:top-16 sm:right-4 sm:w-80 max-h-[60dvh] sm:max-h-[calc(100dvh-5.5rem)] flex flex-col rounded-2xl border shadow-2xl backdrop-blur-xl overflow-hidden ${
                    isLight
                      ? 'bg-white/95 border-amber-900/20 text-[#14142b]'
                      : 'bg-diyCard/95 border-diyBorder text-[#ffffff]'
                  }`}
                >
                    <div
                      className={`px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${
                        isLight ? 'border-amber-900/12' : 'border-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">Copy from Your Profile</p>
                        <p className={`text-[10px] ${isLight ? 'text-[#4e536b]' : 'text-slate-400'}`}>
                          Tap Copy, then paste into the Luma form.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setHelperOpen(false)}
                        aria-label="Minimize My Details"
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isLight
                            ? 'text-[#4e536b] hover:bg-amber-100'
                            : 'text-slate-400 hover:bg-white/10 hover:text-[#ffffff]'
                        }`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-2.5 overflow-y-auto space-y-2">
                      {profileFields.length > 0 ? (
                        profileFields.map((field) => {
                          const isCopied = copiedKey === field.key;
                          return (
                            <div
                              key={field.key}
                              className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2.5 border ${
                                isLight
                                  ? 'bg-amber-50/80 border-amber-900/12'
                                  : 'bg-diySlate/90 border-white/10'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-[10px] font-bold uppercase tracking-wider ${
                                    isLight ? 'text-[#4e536b]' : 'text-slate-400'
                                  }`}
                                >
                                  {field.label}
                                </p>
                                <p
                                  className={`text-xs font-semibold truncate ${
                                    isLight ? 'text-[#14142b]' : 'text-[#ffffff]'
                                  }`}
                                  title={field.value}
                                >
                                  {field.value}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => void handleCopyField(field.key, field.value)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 transition-colors cursor-pointer ${
                                  isCopied
                                    ? 'bg-emerald-500 text-[#052e16]'
                                    : isLight
                                      ? 'bg-cyan-600 text-[#ffffff] hover:bg-cyan-700'
                                      : 'bg-accentCyan/20 border border-accentCyan/40 text-accentCyan hover:bg-accentCyan hover:text-black'
                                }`}
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-3 text-center space-y-3">
                          <p
                            className={`text-xs leading-relaxed ${
                              isLight ? 'text-[#4e536b]' : 'text-slate-300'
                            }`}
                          >
                            Sign in or create a student account to view and copy your saved profile details here in one tap.
                          </p>
                          {onOpenLogin && (
                            <button
                              type="button"
                              onClick={() => {
                                setHelperOpen(false);
                                onClose();
                                onOpenLogin();
                              }}
                              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                isLight
                                  ? 'bg-cyan-600 text-[#ffffff] hover:bg-cyan-700'
                                  : 'bg-accentCyan text-black hover:bg-cyan-300'
                              }`}
                            >
                              Sign In / Create Account
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </aside>
              </>
            )}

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
