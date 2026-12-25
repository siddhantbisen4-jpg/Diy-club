
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
  Users,
  Trophy,
  Camera,
} from 'lucide-react';
import type { FestivalEvent } from '../types/siteContent';

interface EventDetailsPageProps {
  event: FestivalEvent;
  onBack: () => void;
}

const timeline = [
  {
    time: '09:00 AM',
    title: 'Registration & Welcome',
    description:
      'Participants arrive, complete registration and get ready for an exciting day.',
    tag: 'WELCOME',
    icon: '✦',
  },
  {
    time: '10:00 AM',
    title: 'Opening Ceremony',
    description:
      'The event officially begins with an introduction and an inspiring welcome.',
    tag: 'CEREMONY',
    icon: '◈',
  },
  {
    time: '11:00 AM',
    title: 'Competitions & Activities',
    description:
      'Students participate in exciting challenges, creative activities and competitions.',
    tag: 'ACTIVITIES',
    icon: '⚡',
  },
  {
    time: '02:00 PM',
    title: 'Showcase & Performances',
    description:
      'Experience innovative projects, creative performances and memorable moments.',
    tag: 'SHOWCASE',
    icon: '✧',
  },
  {
    time: '04:00 PM',
    title: 'Awards & Closing',
    description:
      'Celebrate the winners, appreciate participants and conclude the event.',
    tag: 'CELEBRATION',
    icon: '🏆',
  },
];

const gallery = [
  {
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=90',
    title: 'The Grand Gathering',
    description:
      'An unforgettable atmosphere filled with excitement, energy and enthusiastic participants.',
    category: 'EVENT MOMENTS',
    size: 'large',
  },
  {
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=90',
    title: 'Ideas in Action',
    description:
      'Students bringing their innovative ideas to life through practical experiences.',
    category: 'INNOVATION',
    size: 'small',
  },
  {
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=90',
    title: 'Team Collaboration',
    description:
      'Creativity and teamwork coming together to make something extraordinary.',
    category: 'TEAMWORK',
    size: 'small',
  },
  {
    image:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=90',
    title: 'Moments on Stage',
    description:
      'A special moment celebrating talent, confidence and student participation.',
    category: 'HIGHLIGHTS',
    size: 'medium',
  },
  {
    image:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=90',
    title: 'Memories Together',
    description:
      'The people, smiles and memories that made this event special.',
    category: 'MEMORIES',
    size: 'medium',
  },
];

export function EventDetailsPage({
  event,
  onBack,
}: EventDetailsPageProps) {
  const [activePhoto, setActivePhoto] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhoto(null);

      if (e.key === 'ArrowRight') {
        setActivePhoto((current) =>
          current === null ? null : (current + 1) % gallery.length
        );
      }

      if (e.key === 'ArrowLeft') {
        setActivePhoto((current) =>
          current === null
            ? null
            : (current - 1 + gallery.length) % gallery.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const currentPhoto =
    activePhoto === null ? null : gallery[activePhoto];

  return (
    <main className="event-details-page">

      {/* BACK NAVIGATION */}

      <div className="event-back-wrap">
        <button
          type="button"
          onClick={onBack}
          className="event-back-button"
        >
          <ArrowLeft size={17} />
          <span>Back to Events</span>
        </button>

        <span className="event-page-label">
          DIY CLUB / EVENT EXPERIENCE
        </span>
      </div>

      {/* 01 — EVENT INFORMATION */}

      <section className="event-intro-section">

        <div className="event-intro-copy">

          <span className="event-eyebrow">
            <Sparkles size={14} />
            {event.category || 'DIY CLUB EXPERIENCE'}
          </span>

          <h1 className="event-main-title">
            {event.title}
            <span className="event-title-accent">
              {' '}2026
            </span>
          </h1>

          <p className="event-tagline">
            Innovate. Collaborate. Experience.
          </p>

          <p className="event-description">
            {event.description}
          </p>

          <div className="event-information-grid">

            <div className="event-info-item">
              <CalendarDays />
              <div>
                <span>EVENT DATE</span>
                <strong>{event.date || 'Coming Soon'}</strong>
              </div>
            </div>

            <div className="event-info-item">
              <Clock3 />
              <div>
                <span>EVENT TIME</span>
                <strong>09:00 AM onwards</strong>
              </div>
            </div>

            <div className="event-info-item">
              <MapPin />
              <div>
                <span>VENUE</span>
                <strong>GH Raisoni College, Pune</strong>
              </div>
            </div>

          </div>

          <button
            type="button"
            className="event-explore-button"
            onClick={() => {
              document
                .getElementById('event-journey')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Explore Event Journey
            <ArrowRight size={18} />
          </button>

        </div>

        <div className="event-hero-visual">

          <img
            src={event.image}
            alt={event.title}
            className="event-hero-image"
          />

          <div className="event-hero-overlay" />

          <div className="event-hero-caption">
            <span>THE EXPERIENCE</span>
            <h2>Make Every Moment Count.</h2>
          </div>

          <div className="event-hero-index">
            <span>DIY</span>
            <span>EVENT / 01</span>
          </div>

        </div>

      </section>

      {/* EVENT HIGHLIGHT STRIP */}

      <section className="event-stats-strip">

        <div className="event-stat">
          <Users />
          <div>
            <strong>COMMUNITY</strong>
            <span>Students Together</span>
          </div>
        </div>

        <div className="event-stat">
          <Trophy />
          <div>
            <strong>EXPERIENCE</strong>
            <span>Challenges & Awards</span>
          </div>
        </div>

        <div className="event-stat">
          <Camera />
          <div>
            <strong>MEMORIES</strong>
            <span>Captured Moments</span>
          </div>
        </div>

      </section>

      {/* 02 — EVENT JOURNEY TIMELINE */}

      <section
        id="event-journey"
        className="event-journey-section"
      >

        <div className="event-section-heading">
          <div>
            <span className="event-section-kicker">
              02 / THE EXPERIENCE
            </span>

            <h2>
              Event <span>Journey.</span>
            </h2>

            <p>
              Every moment has a story. Explore how the day unfolds.
            </p>
          </div>

          <span className="event-side-note">
            FROM START TO FINISH ↗
          </span>
        </div>

        <div className="event-timeline">

          <div className="event-timeline-line" />

          {timeline.map((item, index) => (
            <article
              className="event-timeline-item"
              key={item.title}
              style={{
                animationDelay: `${index * 120}ms`,
              }}
            >

              <div className="event-timeline-marker">
                <span>{String(index + 1).padStart(2, '0')}</span>
              </div>

              <div className="event-timeline-card">

                <span className="event-timeline-tag">
                  {item.tag}
                </span>

                <span className="event-timeline-icon">
                  {item.icon}
                </span>

                <span className="event-timeline-time">
                  <Clock3 size={14} />
                  {item.time}
                </span>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

              </div>

            </article>
          ))}

        </div>

      </section>

      {/* 03 — EVENT LIVE PHOTOS */}

      <section className="event-gallery-section">

        <div className="event-section-heading">
          <div>

            <span className="event-section-kicker">
              03 / MOMENTS CAPTURED
            </span>

            <h2>
              The Live <span>Frames.</span>
            </h2>

            <p>
              A collection of moments, people and experiences
              that made this event unforgettable.
            </p>

          </div>

          <span className="event-side-note">
            SCROLL THROUGH MEMORIES ↘
          </span>
        </div>

        <div className="event-gallery-grid">

          {gallery.map((photo, index) => (
            <button
              type="button"
              className={`event-gallery-card event-gallery-${photo.size}`}
              key={photo.title}
              onClick={() => setActivePhoto(index)}
              style={{
                animationDelay: `${index * 100}ms`,
              }}
            >

              <div className="event-gallery-image-wrap">

                <img
                  src={photo.image}
                  alt={photo.title}
                  loading="lazy"
                />

                <span className="event-gallery-number">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span className="event-gallery-open">
                  <ArrowRight size={20} />
                </span>

              </div>

              <div className="event-gallery-caption">

                <span>{photo.category}</span>

                <h3>{photo.title}</h3>

                <p>{photo.description}</p>

              </div>

            </button>
          ))}

        </div>

      </section>

      {/* ENDING */}

      <section className="event-ending-section">

        <span>THE STORY DOESN'T END HERE</span>

        <h2>
          More Events.
          <br />
          More <em>Memories.</em>
        </h2>

        <button
          type="button"
          onClick={onBack}
          className="event-ending-button"
        >
          Explore More Events
          <ArrowRight size={18} />
        </button>

      </section>

      {/* PHOTO LIGHTBOX */}

      {currentPhoto && activePhoto !== null && (

        <div
          className="event-lightbox"
          onClick={() => setActivePhoto(null)}
        >

          <button
            type="button"
            className="event-lightbox-close"
            onClick={() => setActivePhoto(null)}
            aria-label="Close photo viewer"
          >
            <X />
          </button>

          <button
            type="button"
            className="event-lightbox-arrow event-lightbox-prev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              setActivePhoto(
                (activePhoto - 1 + gallery.length) % gallery.length
              );
            }}
          >
            <ChevronLeft />
          </button>

          <div
            className="event-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >

            <img
              src={currentPhoto.image}
              alt={currentPhoto.title}
            />

            <div className="event-lightbox-caption">
              <span>{currentPhoto.category}</span>
              <h3>{currentPhoto.title}</h3>
              <p>{currentPhoto.description}</p>
            </div>

          </div>

          <button
            type="button"
            className="event-lightbox-arrow event-lightbox-next"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              setActivePhoto((activePhoto + 1) % gallery.length);
            }}
          >
            <ChevronRight />
          </button>

        </div>

      )}

    </main>
  );
}
