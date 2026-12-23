import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Users, X, type LucideIcon } from 'lucide-react';

export type DomainId =
  | 'pr'
  | 'documentation'
  | 'technical'
  | 'management'
  | 'content'
  | 'decor';

export interface DomainConfig {
  id: DomainId;
  name: string;
  description: string;
  icon: LucideIcon;
  image?: string;
  accentTextClass: string;
  iconBoxClass: string;
  badgeClass: string;
  hoverBorderClass: string;
}

export interface DomainMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  domains: DomainId[];
}

interface DomainMembersModalProps {
  domain: DomainConfig | null;
  members: DomainMember[];
  isClosing: boolean;
  onClose: () => void;
}

/**
 * Accessible modal overlay displaying the selected domain's details and members.
 * Rendered via portal into document.body so 3D section transforms never affect fixed positioning or scroll.
 */
export function DomainMembersModal({
  domain,
  members,
  isClosing,
  onClose,
}: DomainMembersModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!domain) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the close button without scrolling the background page.
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [domain, onClose]);

  if (!domain) return null;

  const DomainIcon = domain.icon;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="domain-modal-title"
      aria-describedby="domain-modal-description"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-diyCard border border-diyBorder shadow-2xl overflow-hidden transition-all duration-200 motion-reduce:transition-none ${
          isClosing ? 'opacity-0 scale-95 translate-y-2' : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-diyBorder flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 shrink-0 rounded-2xl border overflow-hidden flex items-center justify-center ${domain.iconBoxClass}`}
            >
              {domain.image ? (
                <img
                  src={domain.image}
                  alt={`${domain.name} logo`}
                  className="w-full h-full object-cover domain-logo-img"
                />
              ) : (
                <DomainIcon className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <div>
              <span
                className={`inline-block text-[10px] font-bold tracking-[0.2em] uppercase mb-1 ${domain.accentTextClass}`}
              >
                DIY Club Domain
              </span>
              <h3
                id="domain-modal-title"
                className="font-display text-xl sm:text-2xl font-bold text-white"
              >
                {domain.name} Domain
              </h3>
              <p
                id="domain-modal-description"
                className="text-slate-300 text-xs sm:text-sm leading-relaxed mt-1.5"
              >
                {domain.description}
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${domain.name} domain modal`}
            className="shrink-0 w-9 h-9 rounded-xl bg-diySlate border border-diyBorder text-slate-400 hover:text-white hover:border-slate-500 transition-colors flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accentCyan"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Members Area */}
        <div className="p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Users className={`w-4 h-4 ${domain.accentTextClass}`} aria-hidden="true" />
              <span>Domain Members</span>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${domain.badgeClass}`}
            >
              {members.length} {members.length === 1 ? 'Member' : 'Members'}
            </span>
          </div>

          {members.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {members.map((member) => (
                <div
                  key={`${domain.id}-${member.id}`}
                  className="p-4 rounded-xl bg-diySlate border border-diyBorder hover:border-slate-500/70 transition-colors flex items-center gap-3.5"
                >
                  <div
                    className={`w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center font-display font-bold text-sm ${domain.iconBoxClass}`}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-display text-sm font-bold text-white truncate">
                      {member.name}
                    </h4>
                    <p className={`text-xs font-medium truncate mt-0.5 ${domain.accentTextClass}`}>
                      {member.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-diySlate border border-diyBorder text-center">
              <p className="text-slate-400 text-xs">
                No members assigned to this domain yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
