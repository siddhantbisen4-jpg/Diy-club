import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PastEventItem } from '../data/pastEvents';

interface PastEventTileProps {
  event: PastEventItem;
  staggerDelayMs?: number;
  isSectionVisible: boolean;
  isTabVisible: boolean;
  prefersReducedMotion: boolean;
  isHovered: boolean;
  onHoverChange: (hovered: boolean) => void;
}

const AUTO_ROTATE_INTERVAL_MS = 2000;
const SWIPE_THRESHOLD_PX = 40;

export const PastEventTile = memo(function PastEventTile({
  event,
  staggerDelayMs = 0,
  isSectionVisible,
  isTabVisible,
  prefersReducedMotion,
  isHovered,
  onHoverChange,
}: PastEventTileProps) {
  const images = event.images.length > 0 ? event.images : [''];
  const totalImages = images.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [manualResetTick, setManualResetTick] = useState(0);

  const touchStartX = useRef<number | null>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    setActiveIndex(0);
    hasInteracted.current = false;
  }, [event.id]);

  // Independent staggered automatic rotation every 2 seconds
  useEffect(() => {
    if (
      totalImages <= 1 ||
      !isSectionVisible ||
      !isTabVisible ||
      prefersReducedMotion
    ) {
      return;
    }

    let intervalId: number | undefined;
    const initialDelay = hasInteracted.current
      ? AUTO_ROTATE_INTERVAL_MS
      : AUTO_ROTATE_INTERVAL_MS + staggerDelayMs;

    const timeoutId = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % totalImages);
      intervalId = window.setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % totalImages);
      }, AUTO_ROTATE_INTERVAL_MS);
    }, initialDelay);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };
  }, [
    totalImages,
    isSectionVisible,
    isTabVisible,
    prefersReducedMotion,
    staggerDelayMs,
    manualResetTick,
  ]);

  const goPrev = useCallback(
    (e?: React.MouseEvent<HTMLButtonElement>) => {
      if (e) {
        e.stopPropagation();
        e.currentTarget.blur();
      }
      if (totalImages <= 1) return;
      hasInteracted.current = true;
      setActiveIndex((prev) => (prev - 1 + totalImages) % totalImages);
      setManualResetTick((tick) => tick + 1);
    },
    [totalImages],
  );

  const goNext = useCallback(
    (e?: React.MouseEvent<HTMLButtonElement>) => {
      if (e) {
        e.stopPropagation();
        e.currentTarget.blur();
      }
      if (totalImages <= 1) return;
      hasInteracted.current = true;
      setActiveIndex((prev) => (prev + 1) % totalImages);
      setManualResetTick((tick) => tick + 1);
    },
    [totalImages],
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || totalImages <= 1) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
    touchStartX.current = null;
  };

  return (
    <div
      className={`past-event-column relative flex flex-col items-center h-full ${
        isHovered ? 'z-30' : 'z-10'
      }`}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {/* Bigger two-part tile: lifts/expands ONLY on hover (never stuck on click) */}
      <article
        aria-label={`${event.title} (${event.year})`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="past-event-tile relative w-full h-full flex flex-col rounded-2xl overflow-hidden select-none cursor-default"
      >
        {/* Part 1 (Bigger): Image carousel */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[4/3] md:max-h-[250px] lg:max-h-[280px] overflow-hidden bg-slate-900 shrink-0">
          <div
            className="past-event-track flex w-full h-full"
            style={{
              transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
              transition: prefersReducedMotion
                ? 'none'
                : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {images.map((src, idx) => (
              <div key={`${event.id}-img-${idx}`} className="w-full h-full shrink-0">
                {src ? (
                  <img
                    src={src}
                    alt={`${event.title} photo ${idx + 1}`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover object-center block"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-800/80 flex items-center justify-center text-slate-500 text-xs">
                    No Image
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Subtle vignette for arrow & indicator legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/15"
          />

          {/* Minimal thin white transparent arrows — NO background circles */}
          {totalImages > 1 && (
            <>
              <button
                type="button"
                aria-label={`Previous image for ${event.title}`}
                onClick={goPrev}
                className="past-event-arrow absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 text-white/85 hover:text-white focus:outline-none focus-visible:text-cyan-300 transition-opacity duration-300 z-20 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                aria-label={`Next image for ${event.title}`}
                onClick={goNext}
                className="past-event-arrow absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-white/85 hover:text-white focus:outline-none focus-visible:text-cyan-300 transition-opacity duration-300 z-20 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" strokeWidth={1.5} />
              </button>

              {/* Subtle slide indicator dots */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20"
              >
                {images.map((_, idx) => (
                  <span
                    key={`${event.id}-dot-${idx}`}
                    className={`block h-1 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? 'w-4 bg-cyan-300/95'
                        : 'w-1.5 bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Part 2 (Smaller): Event description (consistent min height keeps timeline dots aligned) */}
        <div className="past-event-desc-panel px-4 sm:px-5 py-3.5 h-[4.75rem] flex items-center shrink-0">
          <p className="past-event-desc text-xs sm:text-sm leading-relaxed line-clamp-2">
            {event.description}
          </p>
        </div>
      </article>
    </div>
  );
});
