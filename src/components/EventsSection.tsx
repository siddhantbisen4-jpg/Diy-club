import { Trophy } from 'lucide-react';

const GALLERY_PHOTOS = [
  {
    src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    alt: 'Students collaborating at a creative maker workshop',
    caption: 'Build • Create • Collaborate',
  },
  {
    src: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
    alt: 'Colorful creative art materials arranged on a table',
    caption: 'Art • Design • Expression',
  },
  {
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    alt: 'Computer screens and technology workspace',
    caption: 'Code • Experiment • Innovate',
  },
];

const EVENTS = [
  {
    badge: 'Campus Festival',
    badgeClass: 'bg-yellow-950 text-accentGold border border-yellow-800/40',
    hoverClass: 'hover:border-accentGold/50',
    subtitle: 'Annual 2-Day Extravaganza',
    title: 'DIY Mega Fest',
    desc: 'The annual two-day campus festival celebrating technical engineering, competitive gaming, live arts, and sustainable maker culture.',
    tags: ['1000+ Attendees', 'Multi-Arena Challenges', 'Grand Maker Expo'],
  },
  {
    badge: 'Hackathon & Coding',
    badgeClass: 'bg-cyan-950 text-accentCyan border border-cyan-800/40',
    hoverClass: 'hover:border-accentCyan/50',
    subtitle: 'Technical Arena',
    title: 'DevClash',
    desc: '24-hour sprint challenge where students code solutions, build rapid web prototypes, and solve real campus problem statements.',
    tags: ['Algorithmic Sprints', 'Industry Jury Review', 'Cash Prizes'],
  },
  {
    badge: 'Competitive Gaming',
    badgeClass: 'bg-violet-950 text-accentViolet border border-violet-800/40',
    hoverClass: 'hover:border-accentViolet/50',
    subtitle: 'E-Sports Arena',
    title: 'It GamZe',
    desc: 'Competitive gaming tournament testing tactical teamwork, rapid reflex decisions, and game architecture mechanics.',
    tags: ['LAN Tournament', 'Live Shoutcasting', 'Game Design Showcase'],
  },
  {
    badge: 'Strategy & Kinematics',
    badgeClass: 'bg-orange-950 text-orange-400 border border-orange-800/40',
    hoverClass: 'hover:border-orange-500/50',
    subtitle: 'Design Arena',
    title: 'Mind, Motion & Momentum (M3)',
    desc: 'Strategic spatial layouts and mechanical kinetics challenge testing lateral thinking and rapid physical puzzle solving.',
    tags: ['Kinetic Mechanisms', 'Spatial Engineering', 'Team Strategy'],
  },
  {
    badge: 'Live Fine Arts',
    badgeClass: 'bg-pink-950 text-pink-400 border border-pink-800/40',
    hoverClass: 'hover:border-pink-500/50',
    subtitle: 'Visual Arena',
    title: 'Canvas Clash',
    desc: 'High-energy live painting and sketching battle where student artists create large murals under timed themed constraints.',
    tags: ['Charcoal & Acrylics', 'Speed Sketching', 'Art Auction'],
  },
  {
    badge: 'Eco-Pillar Feature',
    badgeClass: 'bg-emerald-950 text-accentEmerald border border-emerald-800/40',
    hoverClass: 'hover:border-accentEmerald/50',
    subtitle: 'Sustainability Arena',
    title: 'Trash to Treasure & Timeless Ties',
    desc: 'Upcycling competition converting reclaimed electronic scrap, plastic, and cardboard into functional everyday products.',
    tags: ['Zero-Waste Engineering', 'Functional Art', 'Eco-Impact Score'],
  },
];

export function EventsSection() {
  return (
    <section id="events" className="py-24 px-4 max-w-5xl mx-auto app-view-active">
      <div className="text-left mb-10">
        <span className="text-xs font-bold tracking-[0.25em] text-accentGold uppercase block mb-2">
          EVENTS &amp; FESTIVALS
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white">
          Moments That Made Us
        </h2>
        <p className="text-slate-400 text-sm md:text-base mt-2">
          Explore the creativity, innovation, teamwork, and unforgettable experiences of the DIY Club.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {GALLERY_PHOTOS.map((photo) => (
          <figure key={photo.caption} className="depth-card overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900">
            <img className="w-full h-44 object-cover" loading="lazy" alt={photo.alt} src={photo.src} />
            <figcaption className="px-4 py-3 text-xs text-slate-300">{photo.caption}</figcaption>
          </figure>
        ))}
      </div>

      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-amber-950/40 via-diyCard to-diySlate border-2 border-accentGold/60 mb-12 shadow-2xl relative">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-accentGold/20 border border-accentGold/50 flex items-center justify-center text-accentGold shrink-0">
            <Trophy className="w-9 h-9" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-accentGold/20 text-accentGold border border-accentGold/40 uppercase">
                ANNUAL RECOGNITION
              </span>
              <span className="text-xs text-slate-400 font-medium">Flagship Award</span>
            </div>
            <h3 className="font-display text-xl md:text-2xl font-bold text-white mt-1">
              Mr. DIY &amp; Ms. DIY Trophies
            </h3>
            <p className="text-slate-300 text-xs md:text-sm mt-2 leading-relaxed">
              The premier annual honor awarded to recognize versatility, dedication, and exceptional talent across both technical engineering and creative physical arts during the academic year.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 scene-3d">
        {EVENTS.map((ev, index) => (
          <div
            key={ev.title}
            className={`depth-card adi23-slide ${index % 2 === 0 ? 'from-right' : 'from-left'} relative p-6 rounded-2xl bg-diyCard border border-diyBorder ${ev.hoverClass} transition-all`}
            style={{ transitionDelay: `${(index % 2) * 90}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded ${ev.badgeClass}`}>{ev.badge}</span>
              <span className="text-xs text-slate-500 font-medium">{ev.subtitle}</span>
            </div>
            <h4 className="font-display text-xl font-bold text-white mb-2">{ev.title}</h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">{ev.desc}</p>
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
              {ev.tags.map((tag) => (
                <span key={tag} className="px-2 py-1 rounded bg-slate-800">{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
