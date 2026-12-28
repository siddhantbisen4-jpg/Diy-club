import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DEFAULT_SITE_CONTENT,
  type SiteContent,
} from '../types/siteContent';
import {
  DEFAULT_PAST_EVENT_YEAR,
  PAST_EVENT_YEARS,
  PAST_EVENTS_BY_YEAR,
  type PastEventItem,
} from '../data/pastEvents';
import { PastEventTile } from './PastEventTile';

const STAGGER_DELAY_MS = 450;
const AUTO_SCROLL_RESUME_DELAY_MS = 1000;
const AUTO_SCROLL_PROGRESS_PER_SEC = 0.019; // gentle full-timeline glide

// Coordinated color cycle matching the light-theme DIY tape/confetti palette
// (In dark mode, CSS keeps everything unified in the cyan/teal circuit-board palette.)
const LIGHT_TILE_COLORS = [
  { color: '#0284c7', soft: 'rgba(2, 132, 199, 0.35)', glow: 'rgba(2, 132, 199, 0.32)' },   // Sky Blue
  { color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.42)', glow: 'rgba(245, 158, 11, 0.34)' }, // Amber Gold
  { color: '#10b981', soft: 'rgba(16, 185, 129, 0.38)', glow: 'rgba(16, 185, 129, 0.32)' }, // Mint Emerald
  { color: '#ec4899', soft: 'rgba(236, 72, 153, 0.38)', glow: 'rgba(236, 72, 153, 0.32)' }, // Pink
  { color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.38)', glow: 'rgba(139, 92, 246, 0.32)' }, // Violet
  { color: '#f43f5e', soft: 'rgba(244, 63, 94, 0.38)', glow: 'rgba(244, 63, 94, 0.32)' },   // Coral
];

const DARK_TILE_COLORS = [
  { color: '#22d3ee', soft: 'rgba(34, 211, 238, 0.38)', glow: 'rgba(0, 229, 255, 0.32)' },
  { color: '#38bdf8', soft: 'rgba(56, 189, 248, 0.38)', glow: 'rgba(56, 189, 248, 0.3)' },
  { color: '#2dd4bf', soft: 'rgba(45, 212, 191, 0.38)', glow: 'rgba(45, 212, 191, 0.3)' },
  { color: '#06b6d4', soft: 'rgba(6, 182, 212, 0.38)', glow: 'rgba(6, 182, 212, 0.32)' },
];

export function EventsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const progressGlowRef = useRef<HTMLDivElement | null>(null);

  // Refs for buttery 60-120fps scroll animation WITHOUT React re-renders
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const maxTranslateRef = useRef(0);
  const scrollableRef = useRef(1);
  const rafIdRef = useRef(0);
  const hoveredRef = useRef(false);
  const autoScrollPausedUntilRef = useRef(0);
  const isSectionVisibleRef = useRef(false);
  const isTabVisibleRef = useRef(true);

  const [siteEvents, setSiteEvents] = useState<SiteContent['events']>(
    DEFAULT_SITE_CONTENT.events,
  );
  const [selectedYear, setSelectedYear] = useState<number>(DEFAULT_PAST_EVENT_YEAR);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);
  const [isSectionVisible, setIsSectionVisible] = useState<boolean>(false);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Mirror state into refs so the auto-scroll loop never restarts or re-renders unnecessarily
  useEffect(() => {
    const isHovering = hoveredEventId !== null;
    if (hoveredRef.current && !isHovering) {
      autoScrollPausedUntilRef.current = performance.now() + AUTO_SCROLL_RESUME_DELAY_MS;
    }
    hoveredRef.current = isHovering;
  }, [hoveredEventId]);

  useEffect(() => {
    isSectionVisibleRef.current = isSectionVisible;
  }, [isSectionVisible]);

  useEffect(() => {
    isTabVisibleRef.current = isTabVisible;
  }, [isTabVisible]);

  // Load CMS event items so real uploaded photos/galleries merge into matching tiles
  useEffect(() => {
    let active = true;

    const loadContent = () => {
      fetch('/api/site-content')
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (active && data?.events) {
            setSiteEvents(data.events);
          }
        })
        .catch(() => undefined);
    };

    loadContent();
    window.addEventListener('diy-site-content-updated', loadContent);

    return () => {
      active = false;
      window.removeEventListener('diy-site-content-updated', loadContent);
    };
  }, []);

  // Flatten ALL events across ALL years into ONE continuous timeline (2026 -> 2025 -> 2024)
  const { allEvents, yearStartIndex } = useMemo(() => {
    const cmsById = new Map(siteEvents.items.map((item) => [item.id, item]));
    const flat: PastEventItem[] = [];
    const startIdx = new Map<number, number>();

    PAST_EVENT_YEARS.forEach((year) => {
      startIdx.set(year, flat.length);
      const yearItems = PAST_EVENTS_BY_YEAR[year] ?? [];

      yearItems.forEach((event) => {
        if (!event.eventRouteId) {
          flat.push(event);
          return;
        }
        const cmsItem = cmsById.get(event.eventRouteId);
        if (!cmsItem) {
          flat.push(event);
          return;
        }

        const cmsGalleryImages =
          cmsItem.details?.gallery
            ?.map((g) => g.image)
            .filter((src): src is string => Boolean(src)) ?? [];

        const mergedImages = [
          ...(cmsItem.image ? [cmsItem.image] : []),
          ...cmsGalleryImages,
        ].filter((src, index, arr) => arr.indexOf(src) === index);

        if (mergedImages.length === 0) {
          flat.push(event);
          return;
        }

        flat.push({
          ...event,
          images:
            mergedImages.length >= 2
              ? mergedImages
              : [mergedImages[0], ...event.images.slice(1)],
        });
      });
    });

    return { allEvents: flat, yearStartIndex: startIdx };
  }, [siteEvents.items]);

  // Track section visibility via IntersectionObserver to start/pause carousels
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsSectionVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsSectionVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause auto-rotation when the browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Respect user's reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // Zero-re-render GPU scroll loop with gentle lerp damping for ultra-smooth motion
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const applyVisuals = (progress: number) => {
      const rail = railRef.current;
      const progressEl = progressRef.current;
      const overflow = maxTranslateRef.current;
      const x = progress * overflow;

      if (rail) {
        rail.style.transform = `translate3d(-${x.toFixed(2)}px, 0, 0)`;
      }
      if (progressEl) {
        const revealPct = Math.max(4, progress * 100);
        const transformValue = `translate3d(-${(100 - revealPct).toFixed(3)}%, 0, 0)`;
        progressEl.style.transform = transformValue;
        if (progressGlowRef.current) {
          progressGlowRef.current.style.transform = transformValue;
        }
      }

      // Only flip React booleans when actually crossing edge thresholds
      const nextLeft = x > 10;
      const nextRight = overflow - x > 10;
      setCanScrollLeft((prev) => (prev === nextLeft ? prev : nextLeft));
      setCanScrollRight((prev) => (prev === nextRight ? prev : nextRight));

      // Only update React year state when the active year actually changes
      const leadingIndex = Math.min(
        allEvents.length - 1,
        Math.max(0, Math.round(progress * Math.max(0, allEvents.length - 3))),
      );
      const leadEvent = allEvents[leadingIndex];
      if (leadEvent) {
        setSelectedYear((prev) => (prev === leadEvent.year ? prev : leadEvent.year));
      }
    };

    let lastTime = 0;

    const tick = (now: number) => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = target - current;

      if (prefersReducedMotion || Math.abs(diff) < 0.0003) {
        currentProgressRef.current = target;
        applyVisuals(target);
        lastTime = 0;
        rafIdRef.current = 0;
        return;
      }

      // Frame-rate independent exponential smoothing (silky across 60/120/240Hz displays
      // and softens discrete mouse-wheel notches without feeling sluggish)
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      const smoothing = 1 - Math.exp(-10 * dt);

      const next = current + diff * smoothing;
      currentProgressRef.current = next;
      applyVisuals(next);
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    const measure = () => {
      const track = scrollTrackRef.current;
      const viewport = viewportRef.current;
      const rail = railRef.current;
      if (!track || !viewport || !rail) return;

      if (window.innerWidth < 768) {
        maxTranslateRef.current = 0;
        scrollableRef.current = 1;
        rail.style.transform = 'translate3d(0, 0, 0)';
        return;
      }

      maxTranslateRef.current = Math.max(0, rail.scrollWidth - viewport.clientWidth);
      scrollableRef.current = Math.max(1, track.offsetHeight - window.innerHeight);
    };

    const updateTarget = () => {
      const track = scrollTrackRef.current;
      if (!track || window.innerWidth < 768) return;

      autoScrollPausedUntilRef.current = performance.now() + AUTO_SCROLL_RESUME_DELAY_MS;

      const rect = track.getBoundingClientRect();
      targetProgressRef.current = Math.min(
        1,
        Math.max(0, -rect.top / scrollableRef.current),
      );

      if (!rafIdRef.current) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      measure();
      updateTarget();
    };

    measure();
    updateTarget();
    // Ensure initial visuals render immediately on mount
    applyVisuals(targetProgressRef.current);

    const updateMobileScroll = () => {
      const viewport = viewportRef.current;
      const progressEl = progressRef.current;
      if (!viewport || window.innerWidth >= 768) return;

      const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const progress = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));

      if (progressEl) {
        const revealPct = Math.max(6, progress * 100);
        const transformValue = `translate3d(-${(100 - revealPct).toFixed(2)}%, 0, 0)`;
        progressEl.style.transform = transformValue;
        if (progressGlowRef.current) {
          progressGlowRef.current.style.transform = transformValue;
        }
      }

      const leadingIndex = Math.min(
        allEvents.length - 1,
        Math.max(0, Math.round(progress * Math.max(0, allEvents.length - 1))),
      );
      const leadEvent = allEvents[leadingIndex];
      if (leadEvent) {
        setSelectedYear((prev) => (prev === leadEvent.year ? prev : leadEvent.year));
      }
    };

    const pauseOnUserInput = () => {
      autoScrollPausedUntilRef.current = performance.now() + AUTO_SCROLL_RESUME_DELAY_MS;
    };

    let autoRafId = 0;
    let autoLastTime = 0;
    let mobileScrollAccum = 0;

    const autoTick = (now: number) => {
      const dt = autoLastTime ? Math.min(0.05, (now - autoLastTime) / 1000) : 0;
      autoLastTime = now;

      // Live visibility check so auto-scroll starts immediately when the section is on screen
      const sectionEl = sectionRef.current;
      const inView = sectionEl
        ? (() => {
            const r = sectionEl.getBoundingClientRect();
            return r.top < window.innerHeight && r.bottom > 0;
          })()
        : isSectionVisibleRef.current;

      const canAutoScroll =
        inView &&
        isTabVisibleRef.current &&
        !hoveredRef.current &&
        now >= autoScrollPausedUntilRef.current;

      if (canAutoScroll && dt > 0) {
        if (window.innerWidth >= 768) {
          // Re-measure if initial mount measured 0 before layout/CSS finished
          if (maxTranslateRef.current <= 0 && railRef.current && viewportRef.current) {
            maxTranslateRef.current = Math.max(
              0,
              railRef.current.scrollWidth - viewportRef.current.clientWidth,
            );
          }

          let next = targetProgressRef.current + AUTO_SCROLL_PROGRESS_PER_SEC * dt;
          if (next >= 1) next = 0;
          targetProgressRef.current = next;
          currentProgressRef.current = next;
          applyVisuals(next);
        } else {
          const viewport = viewportRef.current;
          if (viewport) {
            const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
            if (maxScroll > 0) {
              mobileScrollAccum += 36 * dt;
              if (mobileScrollAccum >= 1) {
                const step = Math.floor(mobileScrollAccum);
                mobileScrollAccum -= step;
                const nextLeft = viewport.scrollLeft + step;
                viewport.scrollLeft = nextLeft >= maxScroll - 2 ? 0 : nextLeft;
              }
            }
          }
        }
      }

      autoRafId = window.requestAnimationFrame(autoTick);
    };

    autoRafId = window.requestAnimationFrame(autoTick);

    const viewport = viewportRef.current;
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    viewport?.addEventListener('scroll', updateMobileScroll, { passive: true });
    viewport?.addEventListener('touchstart', pauseOnUserInput, { passive: true });
    viewport?.addEventListener('pointerdown', pauseOnUserInput, { passive: true });
    viewport?.addEventListener('wheel', pauseOnUserInput, { passive: true });

    return () => {
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      if (autoRafId) {
        window.cancelAnimationFrame(autoRafId);
      }
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', onResize);
      viewport?.removeEventListener('scroll', updateMobileScroll);
      viewport?.removeEventListener('touchstart', pauseOnUserInput);
      viewport?.removeEventListener('pointerdown', pauseOnUserInput);
      viewport?.removeEventListener('wheel', pauseOnUserInput);
    };
  }, [allEvents, prefersReducedMotion]);

  // Smoothly scroll vertical track to a specific card index
  const scrollToEventIndex = useCallback(
    (eventIndex: number) => {
      autoScrollPausedUntilRef.current = performance.now() + AUTO_SCROLL_RESUME_DELAY_MS;
      const track = scrollTrackRef.current;
      if (!track || typeof window === 'undefined') return;

      if (window.innerWidth < 768) {
        const viewport = viewportRef.current;
        const rail = railRef.current;
        if (!viewport || !rail) return;
        const targetCard = rail.children[eventIndex] as HTMLElement | undefined;
        if (targetCard) {
          viewport.scrollTo({
            left: targetCard.offsetLeft,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
        return;
      }

      const maxSteps = Math.max(1, allEvents.length - 3);
      const targetProgress = Math.min(1, Math.max(0, eventIndex / maxSteps));
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const targetScrollY = trackTop + scrollableRef.current * targetProgress;

      window.scrollTo({
        top: targetScrollY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [allEvents.length, prefersReducedMotion],
  );

  const handleYearSelect = useCallback(
    (year: number) => {
      setSelectedYear(year);
      const idx = yearStartIndex.get(year) ?? 0;
      scrollToEventIndex(idx);
    },
    [yearStartIndex, scrollToEventIndex],
  );

  const handleStep = useCallback(
    (direction: -1 | 1) => {
      const maxSteps = Math.max(1, allEvents.length - 3);
      const currentIdx = Math.round(targetProgressRef.current * maxSteps);
      const nextIdx = Math.min(maxSteps, Math.max(0, currentIdx + direction));
      scrollToEventIndex(nextIdx);
    },
    [allEvents.length, scrollToEventIndex],
  );

  return (
    <section
      ref={sectionRef}
      id="events"
      className="relative z-10 app-view-active"
      style={{ display: 'block', visibility: 'visible', opacity: 1 }}
    >
      {/* Extended scroll track: scrolling vertically smoothly travels across ALL years */}
      <div
        ref={scrollTrackRef}
        className="past-events-scroll-track relative"
      >
        <div className="past-events-sticky md:sticky md:top-0 md:min-h-screen flex flex-col justify-center py-16 md:pt-20 md:pb-8 px-4 sm:px-6">
          <div className="max-w-7xl w-full mx-auto">
            {/* Header with live active year indicator */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5 md:mb-6">
              <div className="text-left">
                <span className="past-event-eyebrow text-xs font-bold tracking-[0.25em] uppercase block mb-1.5">
                  {siteEvents.eyebrow || 'EVENTS & FESTIVALS'}
                </span>
                <h2 className="past-event-heading font-display text-3xl sm:text-4xl md:text-[2.75rem] font-black tracking-tight leading-none">
                  Moments That Made Us
                </h2>
                <p className="past-event-lead text-sm mt-2 max-w-2xl">
                  {siteEvents.description ||
                    'Explore the creativity, innovation, teamwork, and unforgettable experiences of the DIY Club.'}
                </p>
              </div>

              <div className="hidden md:flex flex-col items-end shrink-0">
                <span className="past-event-year-display font-display text-4xl font-black tracking-tight tabular-nums leading-none">
                  {selectedYear}
                </span>
                <span className="past-event-scroll-hint text-[10px] uppercase tracking-[0.22em] mt-1.5">
                  Scroll to travel the timeline
                </span>
              </div>
            </div>

            {/* Single continuous horizontal timeline containing ALL years */}
            <div className="past-events-stage relative">
              {/* Full-bleed thick pipe-like timeline line with flat color-matched glowing edge */}
              <div
                aria-hidden="true"
                className="past-event-timeline-line-wrap pointer-events-none absolute left-1/2 -translate-x-1/2 w-screen h-[8px] md:h-[10px] z-0 bottom-[4.375rem] hidden md:block"
              >
                {/* Unclipped color-matched ambient glow following the exact line gradient */}
                <div className="past-event-timeline-glow-clip absolute -inset-y-2 inset-x-0 overflow-hidden pointer-events-none">
                  <div
                    ref={progressGlowRef}
                    className="past-event-timeline-progress-glow absolute inset-y-2 inset-x-0 will-change-transform"
                    style={{ transform: 'translate3d(-96%, 0, 0)' }}
                  />
                </div>
                <div className="relative w-full h-full overflow-hidden">
                  <div className="past-event-timeline-line w-full h-full" />
                  <div
                    ref={progressRef}
                    className="past-event-timeline-progress absolute inset-0 w-full h-full will-change-transform"
                    style={{ transform: 'translate3d(-96%, 0, 0)' }}
                  />
                </div>
              </div>

              {/* Subtle edge arrows to step along the continuous timeline */}
              {canScrollLeft && (
                <button
                  type="button"
                  aria-label="Scroll to previous events"
                  onClick={() => handleStep(-1)}
                  className="past-events-rail-btn hidden md:flex items-center justify-center absolute -left-3 lg:-left-5 top-[38%] -translate-y-1/2 z-40 w-9 h-9 rounded-full cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.8} />
                </button>
              )}

              {canScrollRight && (
                <button
                  type="button"
                  aria-label="Scroll to next events"
                  onClick={() => handleStep(1)}
                  className="past-events-rail-btn hidden md:flex items-center justify-center absolute -right-3 lg:-right-5 top-[38%] -translate-y-1/2 z-40 w-9 h-9 rounded-full cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.8} />
                </button>
              )}

              {/* Static GPU-composited edge fade overlays (scoped to tiles so the pipe & titles stay crisp) */}
              <div
                aria-hidden="true"
                className={`past-events-edge-fade is-left hidden md:block pointer-events-none absolute left-0 top-4 bottom-[5.8rem] w-20 lg:w-24 z-30 transition-opacity duration-200 ${
                  canScrollLeft ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <div
                aria-hidden="true"
                className={`past-events-edge-fade is-right hidden md:block pointer-events-none absolute right-0 top-4 bottom-[5.8rem] w-24 lg:w-28 z-30 transition-opacity duration-200 ${
                  canScrollRight ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Scrollable viewport */}
              <div
                ref={viewportRef}
                className="past-events-row relative z-10 overflow-x-auto md:overflow-x-hidden pt-4 pb-2 px-2 md:px-1"
              >
                <div
                  ref={railRef}
                  className="flex gap-5 md:gap-7 will-change-transform"
                >
                  {allEvents.map((event, idx) => {
                    const isHovered = hoveredEventId === event.id;
                    const lightColor = LIGHT_TILE_COLORS[idx % LIGHT_TILE_COLORS.length];
                    const darkColor = DARK_TILE_COLORS[idx % DARK_TILE_COLORS.length];
                    const accentStyle = {
                      '--tile-light-color': lightColor.color,
                      '--tile-light-soft': lightColor.soft,
                      '--tile-light-glow': lightColor.glow,
                      '--tile-dark-color': darkColor.color,
                      '--tile-dark-soft': darkColor.soft,
                      '--tile-dark-glow': darkColor.glow,
                    } as React.CSSProperties;

                    return (
                      <div
                        key={event.id}
                        style={accentStyle}
                        className={`past-events-rail-card snap-start shrink-0 flex flex-col items-center relative ${
                          isHovered ? 'z-30' : 'z-10'
                        }`}
                      >
                        {/* Tile */}
                        <div className="w-full">
                          <PastEventTile
                            event={event}
                            staggerDelayMs={(idx % 4) * STAGGER_DELAY_MS}
                            isSectionVisible={isSectionVisible}
                            isTabVisible={isTabVisible}
                            prefersReducedMotion={prefersReducedMotion}
                            isHovered={isHovered}
                            onHoverChange={(h) => setHoveredEventId(h ? event.id : null)}
                          />
                        </div>

                        {/* Fixed-height color-matched stem (h-5 = 1.25rem) */}
                        <div className="hidden md:flex justify-center h-5" aria-hidden="true">
                          <div
                            className={`past-event-stem w-[2.5px] h-full ${
                              isHovered ? 'is-active' : ''
                            }`}
                          />
                        </div>

                        {/* Fixed-height dot slot (h-5 = 1.25rem) — centered on thick pipe */}
                        <div
                          className="hidden md:flex justify-center items-center h-5 relative z-10"
                          aria-hidden="true"
                        >
                          <span
                            className={`past-event-node block rounded-full border-[3px] ${
                              isHovered ? 'is-active' : ''
                            }`}
                          />
                        </div>

                        {/* Fixed-height label slot (h-14 = 3.5rem) */}
                        <div
                          className="text-center mt-3 md:mt-0 md:pt-2 md:h-14 px-2 flex flex-col justify-start"
                          onMouseEnter={() => setHoveredEventId(event.id)}
                          onMouseLeave={() => setHoveredEventId(null)}
                        >
                          <h3
                            className={`past-event-title font-display text-base lg:text-lg font-bold tracking-tight leading-tight ${
                              isHovered ? 'is-active' : ''
                            }`}
                          >
                            {event.title}
                          </h3>
                          <p className="past-event-category text-[10px] uppercase tracking-[0.16em] mt-1">
                            {event.year} · {event.category}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Subtle mobile swipe hint */}
              <p className="md:hidden past-event-swipe-hint text-center text-[11px] uppercase tracking-[0.18em] mt-2">
                Swipe to explore all events
              </p>
            </div>

            {/* Always-visible year indicator buttons (auto-highlight on scroll, click to jump directly) */}
            <div
              role="tablist"
              aria-label="Jump to past events year"
              className="mt-5 md:mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-5"
            >
              {PAST_EVENT_YEARS.map((year) => {
                const isSelected = year === selectedYear;
                return (
                  <button
                    key={year}
                    type="button"
                    role="tab"
                    data-year={year}
                    aria-selected={isSelected}
                    onClick={() => handleYearSelect(year)}
                    className="past-event-year-btn relative px-7 sm:px-9 py-2 sm:py-2.5 rounded-xl font-display text-base sm:text-lg font-bold tracking-wider cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {year}
                    {isSelected && (
                      <motion.span
                        layoutId="active-past-event-year-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="past-event-year-dot pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
