import { useEffect, useRef, useState } from "react";
import { ChevronDown, Rocket } from "lucide-react";

interface HeroSectionProps {
  onOpenModal: (event?: {
    title?: string;
    registrationUrl?: string;
    lumaEventId?: string;
  }) => void;
  onNavigateView: (viewId: string) => void;
}

export function HeroSection({ onOpenModal, onNavigateView }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const cosmicCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [introHidden, setIntroHidden] = useState(false);
  const [homeRevealed, setHomeRevealed] = useState(false);

  const [featuredEvent, setFeaturedEvent] = useState({
    title: "Innovate, Collaborate, and Elevate",
    description:
      "Bridging engineering, technical skills, and creative physical arts through a student-run platform that encourages practical, hands-on projects, real-world problem-solving, and sustainable innovation.",
    poster: "",
    registrationUrl: "https://luma.com/event/evt-peXOS1ijIFIJ1ja",
    lumaEventId: "evt-peXOS1ijIFIJ1ja",
  });

  // Featured Event Data
  useEffect(() => {
    let active = true;

    const applyEvent = (
      event: {
        title?: string;
        description?: string;
        poster?: string;
        registrationUrl?: string;
        lumaEventId?: string;
      } | null,
    ) => {
      if (active && event?.title && event?.description) {
        setFeaturedEvent({
          title: event.title,
          description: event.description,
          poster: event.poster || "",
          registrationUrl: event.registrationUrl ?? "",
          lumaEventId: event.lumaEventId ?? "",
        });
      }
    };

    const handleEventUpdate = (event: Event) => {
      applyEvent(
        (
          event as CustomEvent<{
            title?: string;
            description?: string;
            poster?: string;
            registrationUrl?: string;
            lumaEventId?: string;
          }>
        ).detail,
      );
    };

    window.addEventListener("diy-featured-event-updated", handleEventUpdate);

    fetch("/api/featured-event")
      .then((response) => (response.ok ? response.json() : null))
      .then(applyEvent)
      .catch(() => undefined);

    return () => {
      active = false;
      window.removeEventListener(
        "diy-featured-event-updated",
        handleEventUpdate,
      );
    };
  }, []);

  // Cosmic Introduction Animation
  useEffect(() => {
    const canvas = cosmicCanvasRef.current;
    const hero = heroRef.current;

    if (!canvas || !hero) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;

    const start = performance.now();
    const TAU = Math.PI * 2;

    interface Star {
      x: number;
      y: number;
      z: number;
      s: number;
      tw: number;
      speed: number;
    }

    interface TitleDot {
      tx: number;
      ty: number;
      x: number;
      y: number;
      z: number;
      phase: number;
      size: number;
      delay: number;
    }

    interface FormationDot {
      x: number;
      y: number;
      z: number;
      size: number;
      kind: "square" | "dot";
      phase: number;
    }

    const stars: Star[] = [];
    const title: TitleDot[] = [];
    const formation: FormationDot[] = [];

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const buildTitle = () => {
      title.length = 0;

      const off = document.createElement("canvas");
      const oc = off.getContext("2d");

      if (!oc) return;

      const size = Math.min(112, Math.max(54, width * 0.105));

      off.width = Math.floor(width);
      off.height = Math.floor(Math.min(260, height * 0.58));

      oc.clearRect(0, 0, off.width, off.height);
      oc.fillStyle = "#fff";
      oc.textAlign = "center";
      oc.textBaseline = "middle";
      oc.font = `900 ${size}px "Space Grotesk", Arial, sans-serif`;

      oc.fillText("DIY CLUB", off.width / 2, off.height / 2);

      const data = oc.getImageData(0, 0, off.width, off.height).data;

      const step = width < 600 ? 4 : 3;
      const max = Math.min(1050, Math.floor(width * 1.35));

      let pts: { x: number; y: number }[] = [];

      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 150) {
            pts.push({
              x: x - off.width / 2,
              y: y - off.height / 2,
            });
          }
        }
      }

      if (pts.length > max) {
        const keep: { x: number; y: number }[] = [];

        for (let i = 0; i < max; i++) {
          keep.push(pts[Math.floor((i * pts.length) / max)]);
        }

        pts = keep;
      }

      const cx = width / 2;
      const cy = height / 2;

      for (const p of pts) {
        const ang = Math.random() * TAU;
        const radius = Math.max(width, height) * rand(0.45, 1.25);
        const depth = rand(0.2, 1.8);

        title.push({
          tx: cx + p.x,
          ty: cy + p.y,
          x: cx + Math.cos(ang) * radius,
          y: cy + Math.sin(ang) * radius,
          z: depth,
          phase: rand(0, TAU),
          size: rand(0.65, 1.9),
          delay: rand(500, 2100),
        });
      }
    };

    const makeStars = () => {
      stars.length = 0;
      formation.length = 0;

      const count = Math.min(
        520,
        Math.max(260, Math.floor((width * height) / 2600)),
      );

      for (let i = 0; i < count; i++) {
        stars.push({
          x: rand(-1.15, 1.15),
          y: rand(-0.8, 0.8),
          z: rand(0.03, 1),
          s: rand(0.45, 1.8),
          tw: rand(0, TAU),
          speed: rand(0.00018, 0.00072),
        });
      }

      for (let i = 0; i < 95; i++) {
        formation.push({
          x: rand(-1, 1),
          y: rand(-0.75, 0.75),
          z: rand(0.08, 1),
          size: rand(1, 3),
          kind: Math.random() > 0.55 ? "square" : "dot",
          phase: rand(0, TAU),
        });
      }
    };

    const resize = () => {
      const r = hero.getBoundingClientRect();

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, r.width);
      height = Math.max(1, r.height);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildTitle();
    };

    const drawStar = (s: Star, t: number) => {
      s.z -= s.speed;

      if (s.z < 0.035) {
        s.x = rand(-1.15, 1.15);
        s.y = rand(-0.8, 0.8);
        s.z = 1;
      }

      const perspective = 1 / (s.z + 0.055);

      const x = width / 2 + s.x * width * 0.38 * perspective;

      const y = height / 2 + s.y * height * 0.46 * perspective;

      const size = Math.min(4.5, s.s * (0.45 + perspective * 0.42));

      const tw = 0.58 + 0.42 * Math.sin(s.tw + t * 0.0025);

      ctx.globalAlpha = Math.max(0, tw * (0.2 + Math.min(1, perspective / 3)));

      ctx.fillStyle = "#dff8ff";
      ctx.beginPath();
      ctx.arc(x, y, size, 0, TAU);
      ctx.fill();

      if (perspective > 2.2) {
        ctx.globalAlpha *= 0.22;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - s.x * 18, y - s.y * 18);
        ctx.strokeStyle = "#dff8ff";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    };

    let revealedSent = false;

    const ease = (x: number) => 1 - Math.pow(1 - x, 3);

    const draw = (t: number) => {
      const elapsed = t - start;

      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        s.y += s.speed * (0.7 + s.z * 2);
        s.x += Math.sin(t * 0.00018 + s.tw) * 0.18;

        if (s.y > height * 1.2) {
          s.y = -height * 0.2;
        }

        drawStar(s, t);
      }

      for (let i = 0; i < formation.length; i++) {
        const f = formation[i];

        const a = (i / formation.length) * TAU + t * 0.00055 + f.phase * 0.08;

        const rr =
          Math.min(width, height) *
          (0.17 + 0.16 * Math.sin(i * 2.3 + t * 0.001));

        const targetX = width / 2 + Math.cos(a) * rr;
        const targetY = height / 2 + Math.sin(a) * rr * 0.42;

        const q = ease(Math.max(0, Math.min(1, (elapsed - 650) / 1850)));

        const startX = width / 2 + f.x * width * 0.55;
        const startY = height / 2 + f.y * height * 0.55;

        const x = startX + (targetX - startX) * q;
        const y = startY + (targetY - startY) * q;

        ctx.globalAlpha = 0.2 + 0.55 * q;
        ctx.fillStyle = i % 3 ? "#dff8ff" : "#ffd166";

        if (f.kind === "square") {
          ctx.fillRect(x, y, f.size * 2, f.size * 2);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, f.size, 0, TAU);
          ctx.fill();
        }
      }

      for (const q of title) {
        const local = Math.max(0, Math.min(1, (elapsed - q.delay) / 1250));

        const e = ease(local);

        const x = q.x + (q.tx - q.x) * e;
        const y = q.y + (q.ty - q.y) * e;

        const shimmer = 0.62 + 0.38 * Math.sin(t * 0.004 + q.phase);

        ctx.globalAlpha = local * (0.72 + 0.28 * shimmer);
        ctx.fillStyle = q.phase % 2 > 0.8 ? "#ffd166" : "#e9fbff";

        ctx.beginPath();
        ctx.arc(x, y, q.size * (1 + q.z * 0.3), 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (elapsed > 3350 && !revealedSent) {
        revealedSent = true;
        setIntroHidden(true);
        setHomeRevealed(true);
      }

      if (elapsed <= 4700) {
        frameId = requestAnimationFrame(draw);
      }
    };

    window.addEventListener("resize", resize, { passive: true });

    resize();
    makeStars();

    if (reduce) {
      setIntroHidden(true);
      setHomeRevealed(true);
    } else {
      frameId = requestAnimationFrame(draw);
    }

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frameId);
    };
  }, []);

  // Orbit Animation
  useEffect(() => {
    const canvas = orbitCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };

    window.addEventListener("resize", resize);
    resize();

    let angle1 = 0;
    let angle2 = Math.PI;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      const rx1 = Math.min(canvas.width * 0.42, 280);
      const ry1 = 52;
      const tilt1 = -16 * (Math.PI / 180);

      const rx2 = rx1 * 0.85;
      const ry2 = ry1 * 0.75;
      const tilt2 = 24 * (Math.PI / 180);

      const drawTrack = (
        rx: number,
        ry: number,
        tilt: number,
        color: string,
        dash: number[],
      ) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash(dash);
        ctx.stroke();
        ctx.restore();
      };

      drawTrack(rx1, ry1, tilt1, "rgba(0, 229, 255, 0.25)", [10, 8]);

      drawTrack(rx2, ry2, tilt2, "rgba(245, 158, 11, 0.2)", [6, 10]);

      const x1Raw = rx1 * Math.cos(angle1);
      const y1Raw = ry1 * Math.sin(angle1);

      const x1 = cx + (x1Raw * Math.cos(tilt1) - y1Raw * Math.sin(tilt1));

      const y1 = cy + (x1Raw * Math.sin(tilt1) + y1Raw * Math.cos(tilt1));

      ctx.beginPath();
      ctx.arc(x1, y1, 14, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 229, 255, 0.25)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x1, y1, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#00E5FF";
      ctx.fill();

      const x2Raw = rx2 * Math.cos(-angle2);
      const y2Raw = ry2 * Math.sin(-angle2);

      const x2 = cx + (x2Raw * Math.cos(tilt2) - y2Raw * Math.sin(tilt2));

      const y2 = cy + (x2Raw * Math.sin(tilt2) + y2Raw * Math.cos(tilt2));

      ctx.beginPath();
      ctx.arc(x2, y2, 12, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 209, 102, 0.25)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x2, y2, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#FFD166";
      ctx.fill();

      angle1 += 0.012;
      angle2 += 0.008;

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="hero-shell relative min-h-screen overflow-hidden app-view-active"
    >
      {/* Cosmic Introduction */}
      <div
        id="cosmicIntro"
        className={`cosmic-intro-layer absolute inset-0 z-30 flex items-center justify-center ${
          introHidden ? "is-hidden" : ""
        }`}
        aria-hidden="true"
      >
        <canvas id="cosmicCanvas" ref={cosmicCanvasRef} />
        <div className="cosmic-vignette" />
        <div className="cosmic-intro-wordmark">DIY CLUB</div>
      </div>

      {/* Main Hero Content */}
      <div
        id="originalHome"
        className={`original-home relative z-10 min-h-screen flex flex-col items-center justify-center pt-28 pb-16 px-4 text-center ${
          homeRevealed ? "is-revealed" : ""
        }`}
      >
        {/* College Name 
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/60 text-xs font-semibold text-slate-300 mb-8 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-accentCyan animate-ping" />
          <span>
            G H RAISONI COLLEGE OF ENGINEERING &amp; MANAGEMENT, PUNE
          </span>
        </div>*/}
        {/* GH Raisoni Transparent Logo */}
        <div className="ghrcem-logo-wrap mb-2 -mt-8">
          <img
            src="/public/assets/gh-raisoni-logo-transparent-lightmode.png"
            alt="GH Raisoni College"
            className="ghrcem-logo-image ghrcem-logo-light"
          />

          <img
            src="/public/assets/gh-raisoni-logo-transparent-darkmode.png"
            alt="GH Raisoni College"
            className="ghrcem-logo-image ghrcem-logo-dark"
          />
        </div>

        {/* DIY Club Logo, Cube and Orbit Effects */}
        <div className="relative w-full max-w-5xl h-auto min-h-[160px] sm:h-80 md:h-96 flex items-center justify-center -mt-4 sm:mt-0 hero-3d-stage scene-3d">
          <div className="hero-title-group">
            <div className="hero-title-fx" aria-hidden="true">
              <div className="cube-wrap">
                <div className="cube">
                  <div className="cube-face cube-front">
                    <span>DIY</span>
                  </div>

                  <div className="cube-face cube-back">
                    <span>DIY</span>
                  </div>

                  <div className="cube-face cube-right">
                    <span>DIY</span>
                  </div>

                  <div className="cube-face cube-left">
                    <span>DIY</span>
                  </div>

                  <div className="cube-face cube-top">
                    <span>DIY</span>
                  </div>

                  <div className="cube-face cube-bottom">
                    <span>DIY</span>
                  </div>
                </div>
              </div>

              <div className="orbit-3d one">
                <i />
              </div>

              <div className="orbit-3d two">
                <i />
              </div>

              <canvas
                id="orbitCanvas"
                ref={orbitCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
              />
            </div>

            <div className="relative z-10 select-none depth-title">
              {/*<p className="hero-community-label text-xs md:text-sm font-semibold tracking-[0.35em] text-accentCyan uppercase mb-1">
                G H Raisoni Student Community
              </p>*/}

              {/* GH Raisoni College Logo */}

              {/*<h1 className="flex items-center justify-center gap-2 sm:gap-4">
                <img
                  src="/public/assets/diy-logo-transparent.png"
                  alt="DIY Club Logo"
                  className="hero-diy-logo w-24 sm:w-32 md:w-40 lg:w-48 h-auto object-contain"
                />

                <span className="hero-club-word relative top-3 font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-slate-950 drop-shadow-[0_4px_0_rgba(245,158,11,0.8)]">
                  CLUB
                </span>
              </h1>*/}
              
<p className="!text-[clamp(0.8rem,3.5vw,1.8rem)] font-semibold tracking-[0.08em] sm:tracking-[0.18em] text-accentCyan uppercase mb-2">
  G H Raisoni Student Community
</p>

<h1 className="!text-[clamp(2.7rem,10vw,8rem)] font-display font-black tracking-tight text-white drop-shadow-2xl leading-none">
  DIY CLUB
</h1>

<p className="hero-tagline !text-[clamp(0.75rem,3.2vw,1.5rem)] font-medium tracking-[0.03em] sm:tracking-[0.14em] text-accentGold uppercase mt-3">
  INNOVATE • COLLABORATE • ELEVATE
</p>
            </div>
          </div>
        </div>

        {/* Featured Event Title and Description 
        <div className="max-w-xl mx-auto mt-6 p-5 rounded-2xl bg-diySlate/70 border border-slate-800 backdrop-blur-md shadow-xl">
          <p className="text-accentGold font-bold text-sm md:text-base">
            “{featuredEvent.title}”
          </p>

          <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed">
            {featuredEvent.description}
          </p>
        </div>*/}

        {/* Featured Event Poster 
        {featuredEvent.poster && (
          <section
            className="featured-event-wrap"
            aria-label="Featured event poster"
          >
            <div className="featured-event-frame">
              <div className="featured-event-topline">
                <span className="featured-event-kicker">
                  <span className="featured-event-spark">✦</span> FEATURED EVENT
                </span>

                <span className="featured-event-club">
                  DIY CLUB · GHRCEM
                </span>
              </div>

              <div className="featured-event-image-shell">
                <img
                  className="featured-event-image"
                  src={featuredEvent.poster}
                  alt={`${featuredEvent.title} event poster`}
                />
              </div>

              <div className="featured-event-bottomline">
                <span>INNOVATE</span>
                <i />
                <span>COLLABORATE</span>
                <i />
                <span>ELEVATE</span>
              </div>
            </div>
          </section>
        )}*/}
        {featuredEvent.poster && (
          <section
            className="featured-event-wrap"
            aria-label="Featured event poster"
          >
            <div className="featured-event-frame">
              <span className="fe-blob fe-blob-1" aria-hidden="true" />
              <span className="fe-blob fe-blob-2" aria-hidden="true" />
              <span className="fe-sparkle fe-sparkle-1" aria-hidden="true">
                ✦
              </span>
              <span className="fe-sparkle fe-sparkle-2" aria-hidden="true">
                ✦
              </span>
              <span className="fe-sparkle fe-sparkle-3" aria-hidden="true">
                ✦
              </span>
              <span className="fe-sparkle fe-sparkle-4" aria-hidden="true">
                ✦
              </span>

              <div className="featured-event-topline">
                <span className="featured-event-kicker">
                  <span className="featured-event-spark">✦</span> FEATURED EVENT
                </span>
                <span className="featured-event-club">DIY CLUB · GHRCEM</span>
              </div>

              <div className="featured-event-image-shell">
                <img
                  className="featured-event-image"
                  src={featuredEvent.poster}
                  alt={`${featuredEvent.title} event poster`}
                />
                <span className="fe-shine" aria-hidden="true" />
              </div>

              <div className="featured-event-bottomline">
                <span>INNOVATE</span>
                <i />
                <span>COLLABORATE</span>
                <i />
                <span>ELEVATE</span>
              </div>
            </div>
          </section>
        )}
        <div className="max-w-xl mx-auto mt-6 p-5 rounded-2xl bg-diySlate/70 border border-slate-800 backdrop-blur-md shadow-xl">
          <p className="text-accentGold font-bold text-sm md:text-base">
            “{featuredEvent.title}”
          </p>

          <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed">
            {featuredEvent.description}
          </p>
        </div>

        {/* Registration Button */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 mt-8">
          <button
            type="button"
            data-luma-action="checkout"
            data-luma-event-id={featuredEvent.lumaEventId || undefined}
            onClick={() =>
              onOpenModal({
                title: featuredEvent.title,
                registrationUrl: featuredEvent.registrationUrl,
                lumaEventId: featuredEvent.lumaEventId,
              })
            }
            className="px-6 py-3 rounded-xl bg-accentCyan text-black font-bold text-sm hover:bg-cyan-300 transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            <span>Register for Event</span>
          </button>
        </div>

        {/* Scroll to Explore */}
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            onNavigateView("about");
          }}
          className="mt-16 flex flex-col items-center gap-1 text-slate-500 hover:text-accentCyan transition-colors animate-bounce"
        >
          <span className="text-[10px] font-bold tracking-widest uppercase">
            Scroll To Explore
          </span>

          <ChevronDown className="w-5 h-5" />
        </a>
      </div>
    </section>
  );
}
