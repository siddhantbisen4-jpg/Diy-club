import { ClipboardPen, Instagram, Linkedin, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SiteContent } from '../types/siteContent';

interface FooterProps {
  onOpenModal: () => void;
  onNavigateView: (viewId: string) => void;
}

export function Footer({ onOpenModal, onNavigateView }: FooterProps) {
  const [footerContent, setFooterContent] = useState<SiteContent['footer']>({ clubName: 'DIY CLUB GHRCEM', tagline: 'Innovate, Collaborate, and Elevate', description: 'Bridging engineering, technical skills, and creative physical arts through a student-run platform that encourages practical, hands-on projects, real-world problem-solving, and sustainable innovation.' });
  useEffect(() => {
    let active = true;
    const loadFooter = () => {
      fetch('/api/site-content').then(response => response.ok ? response.json() : null)
        .then(data => { if (active && data?.footer) setFooterContent(data.footer); }).catch(() => undefined);
    };
    loadFooter();
    window.addEventListener('diy-site-content-updated', loadFooter);
    return () => {
      active = false;
      window.removeEventListener('diy-site-content-updated', loadFooter);
    };
  }, []);
  return (
    <footer className="mt-20 border-t border-diyBorder bg-diyDark/90 backdrop-blur-md pt-16 pb-12 px-4">
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
        <h2 className="footer-brand font-display text-4xl sm:text-6xl font-black tracking-wider select-none mb-3">
          {footerContent.clubName}
        </h2>

        <p className="text-accentGold font-bold text-base md:text-lg mb-1">
          “{footerContent.tagline}”
        </p>
        <p className="text-slate-400 text-xs md:text-sm max-w-md">
          G H Raisoni College of Engineering &amp; Management, Pune, India
        </p>

        <div className="flex flex-wrap justify-center gap-6 text-xs text-slate-400 font-semibold my-8">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('home');
            }}
            className="hover:text-accentCyan transition-colors"
          >
            Home
          </a>
          <a
            href="#events"
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('events');
            }}
            className="hover:text-accentCyan transition-colors"
          >
            Past Events
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('about');
            }}
            className="hover:text-accentCyan transition-colors"
          >
            About
          </a>
          <a
            href="#team"
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('team');
            }}
            className="hover:text-accentCyan transition-colors"
          >
            Team
          </a>
          <a
            href="#connect"
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('connect');
            }}
            className="hover:text-accentCyan transition-colors"
          >
            Connect &amp; Register
          </a>
          <a
            href="#play"
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('play');
            }}
            className="hover:text-accentCyan transition-colors"
          >
            🎮 Play Lab
          </a>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <a
            href="https://chat.whatsapp.com/invite/DIYClubGHRCEM"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-emerald-400 hover:border-emerald-400 transition-colors"
            title="WhatsApp Community"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
          <a
            href="https://instagram.com/diyclub_ghrcem"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-pink-400 hover:border-pink-400 transition-colors"
            title="Instagram Profile"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href="https://www.linkedin.com/company/diy-club-ghrcem-pune"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-blue-400 hover:border-blue-400 transition-colors"
            title="LinkedIn Page"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={onOpenModal}
            className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-accentCyan hover:border-accentCyan transition-colors cursor-pointer"
            title="Event Registration"
          >
            <ClipboardPen className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full max-w-xl h-px bg-slate-800/80 mb-6" />

        <p className="text-slate-500 text-xs">
          © 2026 DIY Club, G H Raisoni College of Engineering &amp; Management, Pune. All rights reserved.
        </p>
        <p className="text-slate-600 text-[11px] mt-1">
          {footerContent.description}
        </p>
      </div>
    </footer>
  );
}
