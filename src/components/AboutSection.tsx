import { Check, Compass, Cpu, Leaf, Palette } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="py-24 px-4 max-w-5xl mx-auto app-view-active">
      <div className="text-left mb-12">
        <span className="text-xs font-bold tracking-[0.25em] text-accentCyan uppercase block mb-2">
          ABOUT THE CLUB
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white">Who We Are</h2>
        <p className="text-slate-400 text-sm md:text-base max-w-3xl mt-4 leading-relaxed">
          The DIY Club at G H Raisoni College of Engineering &amp; Management, Pune, is a student-driven community that combines technical innovation, engineering, creative arts, and sustainability. It offers students a collaborative platform to explore ideas, build practical skills, work on hands-on projects, and turn creative concepts into real-world experiences.
        </p>
      </div>

      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-diySlate to-diyCard border border-accentCyan/30 mb-16 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-accentCyan/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-accentCyan/10 border border-accentCyan/30 flex items-center justify-center text-accentCyan shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-white mb-2">Our Mission</h3>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              To create an open and engaging environment where students can combine technical knowledge with creative expression, collaborate across disciplines, develop practical skills, and bring innovative ideas to life.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="font-display text-2xl font-bold text-white">What We Do — The Three Pillars</h3>
        <p className="text-slate-400 text-xs md:text-sm mt-1">
          Our multidisciplinary approach uniting fine arts, advanced engineering, and eco-consciousness.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 scene-3d">
        <div className="depth-card relative p-6 rounded-2xl bg-diyCard border border-diyBorder hover:border-accentAmber/60 transition-all group hover:-translate-y-1 duration-300">
          <div className="w-12 h-12 rounded-xl bg-accentAmber/10 border border-accentAmber/30 flex items-center justify-center text-accentAmber mb-4 group-hover:scale-110 transition-transform">
            <Palette className="w-6 h-6" />
          </div>
          <h4 className="font-display text-lg font-bold text-white">1. Creative Expression</h4>
          <p className="text-accentAmber text-xs font-semibold mt-0.5 mb-3">Tactile Arts &amp; Dimensional Crafts</p>
          <p className="text-slate-400 text-xs leading-relaxed mb-4">
            Unleashing physical imagination and tactile crafts through diverse traditional and contemporary art workshops.
          </p>
          <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentAmber" /> Mandala art &amp; sacred geometry</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentAmber" /> Collage making &amp; visual composition</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentAmber" /> Fine sketching &amp; charcoal study</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentAmber" /> Origami paper engineering</li>
            <li className="flex items-center gap-2 font-medium text-accentGold"><Check className="w-3.5 h-3.5 text-accentGold" /> Clay modelling — “Mud to Masterpiece”</li>
          </ul>
        </div>

        <div className="depth-card relative p-6 rounded-2xl bg-diyCard border border-diyBorder hover:border-accentCyan/60 transition-all group hover:-translate-y-1 duration-300">
          <div className="w-12 h-12 rounded-xl bg-accentCyan/10 border border-accentCyan/30 flex items-center justify-center text-accentCyan mb-4 group-hover:scale-110 transition-transform">
            <Cpu className="w-6 h-6" />
          </div>
          <h4 className="font-display text-lg font-bold text-white">2. Technical Innovation</h4>
          <p className="text-accentCyan text-xs font-semibold mt-0.5 mb-3">Engineering, Code &amp; Architecture</p>
          <p className="text-slate-400 text-xs leading-relaxed mb-4">
            Transforming software and hardware concepts into operational prototypes through practical technical challenges.
          </p>
          <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentCyan" /> Multidisciplinary engineering projects</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentCyan" /> Modern website &amp; full-stack development</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentCyan" /> 24h coding challenges &amp; hackathons</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentCyan" /> Game architecture &amp; mechanics</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentCyan" /> Practical labs &amp; maker hardware</li>
          </ul>
        </div>

        <div className="depth-card relative p-6 rounded-2xl bg-diyCard border border-diyBorder hover:border-accentEmerald/60 transition-all group hover:-translate-y-1 duration-300">
          <div className="w-12 h-12 rounded-xl bg-accentEmerald/10 border border-accentEmerald/30 flex items-center justify-center text-accentEmerald mb-4 group-hover:scale-110 transition-transform">
            <Leaf className="w-6 h-6" />
          </div>
          <h4 className="font-display text-lg font-bold text-white">3. Eco-Sustainability</h4>
          <p className="text-accentEmerald text-xs font-semibold mt-0.5 mb-3">Conscious Upcycling &amp; Earth Care</p>
          <p className="text-slate-400 text-xs leading-relaxed mb-4">
            Reclaiming materials and repurposing scrap into aesthetic art installations and functional sustainable tools.
          </p>
          <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentEmerald" /> Upcycling &amp; eco-friendly activities</li>
            <li className="flex items-center gap-2 font-medium text-emerald-400"><Check className="w-3.5 h-3.5 text-emerald-400" /> “Trash to Treasure” transformations</li>
            <li className="flex items-center gap-2 font-medium text-emerald-400"><Check className="w-3.5 h-3.5 text-emerald-400" /> “Timeless Ties” sustainable craft</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentEmerald" /> Campus clean-tech awareness drives</li>
            <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-accentEmerald" /> Zero-waste maker culture advocacy</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
