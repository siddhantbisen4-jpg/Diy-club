const MEMBERS = [
  {
    initials: 'XYZ',
    name: 'XYZ',
    role: 'ABC',
    roleClass: 'text-accentCyan',
    sub: 'XYZ',
    bio: 'ABC',
    tag: 'XYZ',
    avatarClass: 'from-accentCyan/20 to-slate-800 border-accentCyan/40 text-accentCyan',
    tagClass: 'bg-cyan-950 text-accentCyan border-cyan-800/40',
  },
  {
    initials: 'XY',
    name: 'ABC',
    role: 'ABC',
    roleClass: 'text-accentViolet',
    sub: 'XYZ',
    bio: 'ABC',
    tag: 'XYZ',
    avatarClass: 'from-accentAmber/20 to-slate-800 border-accentAmber/40 text-accentAmber',
    tagClass: 'bg-slate-800 text-slate-300 border-slate-700',
  },
  {
    initials: 'PQ',
    name: 'PQR',
    role: 'ABC',
    roleClass: 'text-accentViolet',
    sub: 'XYZ',
    bio: 'ABC',
    tag: 'XYZ',
    avatarClass: 'from-accentViolet/20 to-slate-800 border-accentViolet/40 text-accentViolet',
    tagClass: 'bg-slate-800 text-slate-300 border-slate-700',
  },
  {
    initials: 'LM',
    name: 'LMN',
    role: 'ABC',
    roleClass: 'text-accentViolet',
    sub: 'XYZ',
    bio: 'ABC',
    tag: 'XYZ',
    avatarClass: 'from-accentEmerald/20 to-slate-800 border-accentEmerald/40 text-accentEmerald',
    tagClass: 'bg-slate-800 text-slate-300 border-slate-700',
  },
  {
    initials: 'RS',
    name: 'RST',
    role: 'ABC',
    roleClass: 'text-accentViolet',
    sub: 'XYZ',
    bio: 'ABC',
    tag: 'XYZ',
    avatarClass: 'from-sky-500/20 to-slate-800 border-sky-400/40 text-sky-400',
    tagClass: 'bg-slate-800 text-slate-300 border-slate-700',
  },
  {
    initials: 'UV',
    name: 'UVW',
    role: 'ABC',
    roleClass: 'text-accentViolet',
    sub: 'XYZ',
    bio: 'ABC',
    tag: 'XYZ',
    avatarClass: 'from-yellow-500/20 to-slate-800 border-yellow-400/40 text-yellow-400',
    tagClass: 'bg-slate-800 text-slate-300 border-slate-700',
  },
];

export function TeamSection() {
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
          Meet the people who bring creativity, collaboration, and innovation to life at GHRCEM.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 scene-3d">
        {MEMBERS.map((m, index) => (
          <div
            key={m.initials}
            className={`depth-card adi1-slide ${index % 2 === 0 ? 'from-right' : 'from-left'} relative p-6 rounded-2xl bg-diyCard border border-diyBorder hover:border-slate-600 transition-all flex flex-col justify-between`}
            style={{ transitionDelay: `${(index % 2) * 90}ms` }}
          >
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${m.avatarClass} border flex items-center justify-center font-bold text-xl`}>
                  {m.initials}
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-white">{m.name}</h4>
                  <p className={`text-xs font-semibold ${m.roleClass}`}>{m.role}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{m.sub}</p>
                </div>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">{m.bio}</p>
            </div>
            <span className={`mt-4 inline-block text-[10px] font-bold px-2.5 py-1 rounded-md border w-fit ${m.tagClass}`}>
              {m.tag}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
