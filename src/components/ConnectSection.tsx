import { Briefcase, Camera, ClipboardCheck, ExternalLink, Instagram, Linkedin, MessageCircle, UserPlus, Users } from 'lucide-react';

interface ConnectSectionProps {
  onOpenModal: () => void;
}

export function ConnectSection({ onOpenModal }: ConnectSectionProps) {
  return (
    <section id="connect" className="py-24 px-4 max-w-5xl mx-auto app-view-active">
      <div className="text-left mb-10">
        <span className="text-xs font-bold tracking-[0.25em] text-accentCyan uppercase block mb-2">
          COMMUNITY &amp; ACTION
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white">
          Let’s Create Something Together
        </h2>
        <p className="text-slate-400 text-sm md:text-base mt-2 max-w-2xl leading-relaxed">
          Have an idea, want to collaborate, or ready to participate? Connect with the DIY Club and become part of a community that innovates, collaborates, and elevates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 scene-3d">
        <div
          className="depth-card adi23-slide from-right relative p-7 rounded-2xl bg-gradient-to-br from-cyan-950/40 to-diyCard border-2 border-accentCyan/80 shadow-2xl flex flex-col justify-between"
          style={{ transitionDelay: '0ms' }}
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-accentCyan/20 text-accentCyan flex items-center justify-center mb-4">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-display text-xl font-bold text-white">Event Registration</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-accentCyan/20 text-accentCyan uppercase">
                PRIMARY ACTION
              </span>
            </div>
            <p className="text-slate-300 text-xs md:text-sm leading-relaxed mb-6">
              Register for upcoming hands-on bootcamps, maker workshops, DevClash coding sprints, and the annual DIY Mega Fest.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onOpenModal}
              className="flex-1 py-3 px-4 rounded-xl bg-accentCyan text-black font-bold text-xs md:text-sm hover:bg-cyan-300 transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register Now</span>
            </button>
            <a
              href="https://forms.gle/diyclubghrcemregistration"
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs md:text-sm transition-all flex items-center justify-center gap-1.5 border border-slate-700"
            >
              <span>Google Form</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>
        </div>

        <div
          className="depth-card adi23-slide from-left relative p-7 rounded-2xl bg-diyCard border border-diyBorder hover:border-emerald-500/50 transition-all flex flex-col justify-between"
          style={{ transitionDelay: '90ms' }}
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-1">WhatsApp Community</h3>
            <p className="text-slate-400 text-xs md:text-sm leading-relaxed mb-6">
              Join the official club WhatsApp group for real-time announcements, team collaborations, project help, and discussion channels.
            </p>
          </div>
          <a
            href="https://chat.whatsapp.com/invite/DIYClubGHRCEM"
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs md:text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            <Users className="w-4 h-4" />
            <span>Join Our Community</span>
          </a>
        </div>

        <div
          className="depth-card adi23-slide from-right relative p-7 rounded-2xl bg-diyCard border border-diyBorder hover:border-pink-500/50 transition-all flex flex-col justify-between"
          style={{ transitionDelay: '0ms' }}
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center mb-4">
              <Instagram className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-1">Instagram Journey</h3>
            <p className="text-slate-400 text-xs md:text-sm leading-relaxed mb-6">
              Follow our visual journey, creative process reels, behind-the-scenes glimpses, and live updates during our festival days.
            </p>
          </div>
          <a
            href="https://instagram.com/diyclub_ghrcem"
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white font-bold text-xs md:text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-600/20"
          >
            <Camera className="w-4 h-4" />
            <span>Follow Our Journey</span>
          </a>
        </div>

        <div
          className="depth-card adi23-slide from-left relative p-7 rounded-2xl bg-diyCard border border-diyBorder hover:border-blue-500/50 transition-all flex flex-col justify-between"
          style={{ transitionDelay: '90ms' }}
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
              <Linkedin className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-1">LinkedIn — DIY Club GHRCEM Pune</h3>
            <p className="text-slate-400 text-xs md:text-sm leading-relaxed mb-6">
              Connect on LinkedIn for official recruitment notices, industry project timelines, certifications, and bootcamp registrations.
            </p>
          </div>
          <a
            href="https://www.linkedin.com/company/diy-club-ghrcem-pune"
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs md:text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
          >
            <Briefcase className="w-4 h-4" />
            <span>Stay Connected</span>
          </a>
        </div>
      </div>
    </section>
  );
}
