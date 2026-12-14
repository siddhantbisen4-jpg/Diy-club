import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  Cpu,
  FileText,
  Kanban,
  Megaphone,
  Palette,
  PenTool,
} from 'lucide-react';
import {
  DomainMembersModal,
  type DomainConfig,
  type DomainId,
  type DomainMember,
} from './DomainMembersModal';

export const DOMAINS: DomainConfig[] = [
  {
    id: 'pr',
    name: 'Public Representation',
    description:
      'Drives club outreach, campus visibility, sponsorships, and external community partnerships.',
    icon: Megaphone,
    image: '/assets/pr.png',
    accentTextClass: 'text-accentCyan',
    iconBoxClass: 'bg-cyan-950 border-cyan-800/40 text-accentCyan',
    badgeClass: 'bg-cyan-950 text-accentCyan border-cyan-800/40',
    hoverBorderClass: 'hover:border-accentCyan/60',
  },
  {
    id: 'documentation',
    name: 'Documentation',
    description:
      'Maintains event reports, official proposals, meeting records, and structured club archives.',
    icon: FileText,
    image: '/assets/doc.png',
    accentTextClass: 'text-accentAmber',
    iconBoxClass: 'bg-orange-950 border-amber-800/40 text-accentAmber',
    badgeClass: 'bg-orange-950 text-accentAmber border-amber-800/40',
    hoverBorderClass: 'hover:border-accentAmber/60',
  },
  {
    id: 'technical',
    name: 'Technical',
    description:
      'Builds web platforms, hardware prototypes, interactive tools, and hands-on tech workshops.',
    icon: Cpu,
    image: '/assets/tech.png',
    accentTextClass: 'text-accentViolet',
    iconBoxClass: 'bg-violet-950 border-violet-800/40 text-accentViolet',
    badgeClass: 'bg-violet-950 text-accentViolet border-violet-800/40',
    hoverBorderClass: 'hover:border-accentViolet/60',
  },
  {
    id: 'management',
    name: 'Management',
    description:
      'Coordinates logistics, schedules, volunteer workflows, and end-to-end event execution.',
    icon: Kanban,
    image: '/assets/management.png',
    accentTextClass: 'text-accentEmerald',
    iconBoxClass: 'bg-emerald-950 border-emerald-800/40 text-accentEmerald',
    badgeClass: 'bg-emerald-950 text-accentEmerald border-emerald-800/40',
    hoverBorderClass: 'hover:border-accentEmerald/60',
  },
  {
    id: 'content',
    name: 'Content',
    description:
      'Crafts engaging copy, event scripts, social media narratives, and creative announcements.',
    icon: PenTool,
    image: '/assets/content.png',
    accentTextClass: 'text-sky-400',
    iconBoxClass: 'bg-cyan-950 border-sky-800/40 text-sky-400',
    badgeClass: 'bg-cyan-950 text-sky-400 border-sky-800/40',
    hoverBorderClass: 'hover:border-sky-400/60',
  },
  {
    id: 'decor',
    name: 'Decor',
    description:
      'Designs stage aesthetics, booth installations, visual themes, and immersive event ambiance.',
    icon: Palette,
    image: '/assets/decor.png',
    accentTextClass: 'text-yellow-400',
    iconBoxClass: 'bg-yellow-950 border-yellow-800/40 text-yellow-400',
    badgeClass: 'bg-yellow-950 text-yellow-400 border-yellow-800/40',
    hoverBorderClass: 'hover:border-yellow-400/60',
  },
];

/**
 * Centralized member directory.
 * Add, remove, or edit members here. A member can belong to multiple domains
 * by including more than one DomainId in their `domains` array.
 */
const MEMBER_DIRECTORY: DomainMember[] = [
  // PR Team (7)
  { id: 'pr-1', name: 'Ananya Mishra', role: 'Lead', initials: 'AM', domains: ['pr'] },
  { id: 'pr-2', name: 'Yash Sangale', role: 'Member', initials: 'YS', domains: ['pr'] },
  { id: 'pr-3', name: 'Tanmay Alhate', role: 'Member', initials: 'TA', domains: ['pr'] },
  { id: 'pr-4', name: 'Arya Sankpal', role: 'Member', initials: 'AS', domains: ['pr'] },
  { id: 'pr-5', name: 'Tamanna Bhangadia', role: 'Member', initials: 'TB', domains: ['pr'] },
  { id: 'pr-6', name: 'Kartiki Dabhade', role: 'Member', initials: 'KD', domains: ['pr'] },
  { id: 'pr-7', name: 'Vanshika Nikam', role: 'Member', initials: 'VN', domains: ['pr'] },

  // Documentation Team (4)
  { id: 'doc-1', name: 'Abhishek Jadhav', role: 'Lead', initials: 'AJ', domains: ['documentation'] },
  { id: 'doc-2', name: 'Vishal Birajdar', role: 'Member', initials: 'VB', domains: ['documentation'] },
  { id: 'doc-3', name: 'Tejas Bondar', role: 'Member', initials: 'TB', domains: ['documentation'] },
  { id: 'doc-4', name: 'Om Kodilkar', role: 'Member', initials: 'OK', domains: ['documentation'] },

  // Technical Team (6)
  { id: 'tech-1', name: 'Siddhant Bisen', role: 'Lead', initials: 'SB', domains: ['technical'] },
  { id: 'tech-2', name: 'Prithvi', role: 'Member', initials: 'PR', domains: ['technical'] },
  { id: 'tech-3', name: 'Ayush Singh', role: 'Member', initials: 'AS', domains: ['technical'] },
  { id: 'tech-4', name: 'Rutuja Gaikwad', role: 'Member', initials: 'RG', domains: ['technical'] },
  { id: 'tech-5', name: 'Rucha More', role: 'Member', initials: 'RM', domains: ['technical'] },
  { id: 'tech-6', name: 'Aditya Singh', role: 'Member', initials: 'AS', domains: ['technical'] },

  // Management Team (9)
  { id: 'mgmt-1', name: 'Trisha Mulik', role: 'Lead', initials: 'TM', domains: ['management'] },
  { id: 'mgmt-2', name: 'Pravin Patil', role: 'Member', initials: 'PP', domains: ['management'] },
  { id: 'mgmt-3', name: 'Aditya Bhalerao', role: 'Member', initials: 'AB', domains: ['management'] },
  { id: 'mgmt-4', name: 'Sanskar Parande', role: 'Member', initials: 'SP', domains: ['management'] },
  { id: 'mgmt-5', name: 'Yugant Sathwane', role: 'Member', initials: 'YS', domains: ['management'] },
  { id: 'mgmt-6', name: 'Prachi Wagh', role: 'Member', initials: 'PW', domains: ['management'] },
  { id: 'mgmt-7', name: 'Sujeet Deukar', role: 'Member', initials: 'SD', domains: ['management'] },
  { id: 'mgmt-8', name: 'Sanjana Shinde', role: 'Member', initials: 'SS', domains: ['management'] },
  { id: 'mgmt-9', name: 'Chirayu More', role: 'Member', initials: 'CM', domains: ['management'] },
  
  // Content Team (5)
  { id: 'content-1', name: 'Shahnawaz', role: 'Lead', initials: 'S', domains: ['content'] },
  { id: 'content-2', name: 'Shradha Ingole', role: 'Member', initials: 'SI', domains: ['content'] },
  { id: 'content-3', name: 'Paratiksha Pawar', role: 'Member', initials: 'PP', domains: ['content'] },
  { id: 'content-4', name: 'Prathmesh Ravirkar', role: 'Member', initials: 'PR', domains: ['content'] },
  { id: 'content-5', name: 'Shilpa Ray', role: 'Member', initials: 'SR', domains: ['content'] },
  { id: 'content-6', name: 'Shirley Bankar', role: 'Member', initials: 'SB', domains: ['content'] },

  // Decor Team (7)
  { id: 'decor-1', name: 'Asmita Andure', role: 'Lead', initials: 'AA', domains: ['decor'] },
  { id: 'decor-2', name: 'Varun Saigar', role: 'Member', initials: 'VS', domains: ['decor'] },
  { id: 'decor-3', name: 'Nidhi Sangare', role: 'Member', initials: 'NS', domains: ['decor'] },
  { id: 'decor-4', name: 'Shivani Kshirsagar', role: 'Member', initials: 'SK', domains: ['decor'] },
  { id: 'decor-5', name: 'Sanskruti Bhagyawant', role: 'Member', initials: 'SB', domains: ['decor'] },
  { id: 'decor-6', name: 'Vaishnavi Deore', role: 'Member', initials: 'VD', domains: ['decor'] },
  { id: 'decor-7', name: 'Atharva Patil', role: 'Member', initials: 'AP', domains: ['decor'] },
];

export const DOMAIN_MEMBERS: Record<DomainId, DomainMember[]> = DOMAINS.reduce(
  (acc, domain) => {
    acc[domain.id] = MEMBER_DIRECTORY.filter((member) =>
      member.domains.includes(domain.id)
    );
    return acc;
  },
  {} as Record<DomainId, DomainMember[]>
);

const MODAL_CLOSE_DURATION_MS = 200;

export function TeamSection() {
  const [selectedDomain, setSelectedDomain] = useState<DomainConfig | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleOpenDomain = (
    domain: DomainConfig,
    triggerElement: HTMLElement
  ) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    lastTriggerRef.current = triggerElement;
    setIsClosing(false);
    setSelectedDomain(domain);
  };

  const handleCardKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    domain: DomainConfig
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpenDomain(domain, event.currentTarget);
    }
  };

  const handleCloseModal = useCallback(() => {
    if (!selectedDomain || isClosing) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      setSelectedDomain(null);
      setIsClosing(false);
      lastTriggerRef.current?.focus({ preventScroll: true });
      return;
    }

    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setSelectedDomain(null);
      setIsClosing(false);
      closeTimerRef.current = null;
      lastTriggerRef.current?.focus({ preventScroll: true });
    }, MODAL_CLOSE_DURATION_MS);
  }, [selectedDomain, isClosing]);

  return (
    <section id="team" className="py-24 px-4 max-w-5xl mx-auto app-view-active">
      <div className="text-left mb-10">
        <span className="text-xs font-bold tracking-[0.25em] text-accentAmber uppercase block mb-2">
          SECTION XYI 1 • CORE MINDS
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white">
          Meet the Minds Behind DIY
        </h2>
        <p className="text-slate-400 text-sm md:text-base mt-2">
          Explore the six working domains that bring creativity, collaboration, and innovation to life at GHRCEM.
        </p>
      </div>

      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 scene-3d"
        style={{ transformStyle: 'flat' }}
      >
        {DOMAINS.map((domain, index) => {
          const Icon = domain.icon;
          const memberCount = DOMAIN_MEMBERS[domain.id].length;

          return (
            <div
              key={domain.id}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              onClick={(e) => handleOpenDomain(domain, e.currentTarget)}
              onKeyDown={(e) => handleCardKeyDown(e, domain)}
              className={`depth-card adi1-slide ${
                index % 2 === 0 ? 'from-right' : 'from-left'
              } h-full text-left relative z-10 p-6 rounded-2xl bg-diyCard border border-diyBorder ${
                domain.hoverBorderClass
              } hover:-translate-y-1 transition-all flex flex-col justify-between cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-accentCyan select-none`}
              style={{ transitionDelay: `${(index % 2) * 90}ms` }}
            >
              <div className="pointer-events-none">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-14 h-14 rounded-2xl border overflow-hidden flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${domain.iconBoxClass}`}
                  >
                    {domain.image ? (
                      <img
                        src={domain.image}
                        alt={`${domain.name} logo`}
                        className="w-full h-full object-cover domain-logo-img"
                      />
                    ) : (
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${domain.badgeClass}`}
                  >
                    {memberCount} {memberCount === 1 ? 'Member' : 'Members'}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-white">
                  {domain.name}
                </h3>
                <p className="text-slate-300 text-xs leading-relaxed mt-2">
                  {domain.description}
                </p>
              </div>

              <div className="pointer-events-none mt-6 pt-4 border-t border-diyBorder flex items-center justify-between">
                <span
                  className={`text-xs font-semibold ${domain.accentTextClass}`}
                >
                  View Members
                </span>
                <ArrowRight
                  className={`w-4 h-4 ${domain.accentTextClass} transition-transform duration-200 group-hover:translate-x-1`}
                  aria-hidden="true"
                />
              </div>
            </div>
          );
        })}
      </div>

      <DomainMembersModal
        domain={selectedDomain}
        members={selectedDomain ? DOMAIN_MEMBERS[selectedDomain.id] : []}
        isClosing={isClosing}
        onClose={handleCloseModal}
      />
    </section>
  );
}
