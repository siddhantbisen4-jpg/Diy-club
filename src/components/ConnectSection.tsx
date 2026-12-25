import { ClipboardCheck, ExternalLink, UserPlus } from "lucide-react";

import { useEffect, useState } from "react";
import { DEFAULT_SITE_CONTENT, type SiteContent } from "../types/siteContent";

interface ConnectSectionProps {
  onOpenModal: () => void;
}

const SOCIAL_LOGOS: Record<string, string> = {
  whatsapp: "/public/assets/whatsapp.png",
  instagram: "/public/assets/instagram.png",
  linkedin: "/public/assets/linkedin.png",
};

export function ConnectSection({ onOpenModal }: ConnectSectionProps) {
  const [community, setCommunity] = useState<SiteContent["community"]>(
    DEFAULT_SITE_CONTENT.community,
  );

  useEffect(() => {
    let active = true;

    const loadCommunity = async () => {
      try {
        const response = await fetch("/api/site-content");

        if (!response.ok) return;

        const data = await response.json();

        if (!active || !data?.community) return;

        const nextCommunity = data.community as SiteContent["community"];

        setCommunity({
          ...DEFAULT_SITE_CONTENT.community,
          ...nextCommunity,
          cards:
            Array.isArray(nextCommunity.cards) && nextCommunity.cards.length > 0
              ? nextCommunity.cards
              : DEFAULT_SITE_CONTENT.community.cards,
        });
      } catch {
        // Keep default content if API is unavailable.
      }
    };

    loadCommunity();

    window.addEventListener("diy-site-content-updated", loadCommunity);

    return () => {
      active = false;
      window.removeEventListener("diy-site-content-updated", loadCommunity);
    };
  }, []);

  const buttonThemes = [
    "bg-accentCyan text-black hover:bg-cyan-300",
    "bg-emerald-600 text-white hover:bg-emerald-500",
    "bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:opacity-90",
    "bg-blue-600 text-white hover:bg-blue-500",
  ];

  return (
    <section
      id="connect"
      className="w-full max-w-5xl mx-auto px-4 py-16 sm:py-20 md:py-24"
    >
      {/* Section Heading */}
      <div className="text-left mb-8 md:mb-10">
        <span className="text-xs font-bold tracking-[0.25em] text-accentCyan uppercase block mb-3">
          {community.eyebrow}
        </span>

        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-diyText leading-tight">
          {community.heading}
        </h2>

        <p className="text-diyMuted text-sm md:text-base mt-3 max-w-2xl leading-relaxed">
          {community.description}
        </p>
      </div>

      {/* Responsive Community Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {community.cards.map((card, index) => {
          const socialLogo = SOCIAL_LOGOS[card.id.toLowerCase()];
          const isRegistration = card.id === "registration";

          return (
            <article
              key={card.id}
              className="
                w-full
                min-w-0
                rounded-2xl
                border border-diyBorder
                bg-diyCard
                p-5 sm:p-6 md:p-7
                flex flex-col
                justify-between
                gap-5
                shadow-sm
                transition-all duration-300
                hover:border-accentCyan/50
              "
            >
              {/* Card Content */}
              <div>
                <div className="w-11 h-11 rounded-xl bg-diyBg border border-diyBorder flex items-center justify-center mb-4 overflow-hidden">

  {socialLogo ? (
    <img
      src={socialLogo}
      alt={`${card.title} official logo`}
      className="w-7 h-7 object-contain"
    />
  ) : (
    <ClipboardCheck className="w-5 h-5 text-accentCyan" />
  )}

</div>

                <h3 className="font-display text-lg sm:text-xl font-bold text-diyText mb-2">
                  {card.title}
                </h3>

                <p className="text-diyMuted text-sm leading-relaxed">
                  {card.description}
                </p>
              </div>

              {/* Registration Buttons */}
              {isRegistration ? (
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={onOpenModal}
                    className={`
                      w-full min-h-12 py-3 px-4
                      rounded-xl font-bold text-sm
                      transition-colors
                      flex items-center justify-center gap-2
                      ${buttonThemes[index % buttonThemes.length]}
                    `}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{card.buttonLabel}</span>
                  </button>

                  {card.url && (
                    <a
                      href={card.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        w-full min-h-12 py-3 px-4
                        rounded-xl
                        bg-diyBg
                        hover:opacity-80
                        text-diyText
                        border border-diyBorder
                        font-semibold text-sm
                        flex items-center justify-center gap-2
                        transition-colors
                      "
                    >
                      <span>External form</span>
                      <ExternalLink className="w-4 h-4 text-diyMuted" />
                    </a>
                  )}
                </div>
              ) : (
                <a
                  href={card.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`
                    w-full min-h-12 py-3 px-4
                    rounded-xl font-bold text-sm
                    transition-colors
                    flex items-center justify-center gap-2
                    ${buttonThemes[index % buttonThemes.length]}
                  `}
                >
                 {socialLogo ? (
  <img
    src={socialLogo}
    alt=""
    className="w-5 h-5 object-contain"
  />
) : (
  <ClipboardCheck className="w-4 h-4" />
)}

<span>{card.buttonLabel}</span>
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
