import { useEffect, useState } from 'react';
import {
  DEFAULT_SITE_CONTENT,
  type SiteContent,
  type FestivalEvent,
} from '../types/siteContent';

import { EventDetailsPage } from './EventDetailsPage';
import { useNavigate } from 'react-router-dom';
export function EventsSection() {
  const navigate = useNavigate();
  
  const [section, setSection] = useState<SiteContent['events']>(
    DEFAULT_SITE_CONTENT.events,
  );

  useEffect(() => {
    let active = true;

    const loadContent = () => {
      fetch('/api/site-content')
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (active && data?.events) {
            setSection(data.events);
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

  const publishedEvents = section.items.filter((event) => event.published);

  
 

return (
  <section
      id="events"
      className="relative z-10 py-24 px-4 max-w-5xl mx-auto app-view-active"
      style={{ display: 'block', visibility: 'visible', opacity: 1 }}
    >
      <div className="text-left mb-10">
        <span className="text-xs font-bold tracking-[0.25em] text-accentGold uppercase block mb-2">
          {section.eyebrow}
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white">
          {section.heading || 'Moments That Made Us'}
        </h2>
        <p className="text-slate-400 text-sm md:text-base mt-2">
          {section.description}
        </p>
      </div>

      {publishedEvents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {publishedEvents.map((event, index) => (
            <article
  key={event.id}
  onClick={() => navigate(`/events/${event.id}`)}
  role="link"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigate(`/events/${event.id}`);
    }
  }}
  className="group relative overflow-hidden rounded-2xl bg-diyCard border border-diyBorder hover:border-accentGold/60 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-accentGold"
  style={{ transitionDelay: `${index * 80}ms` }}
>
              <div className="relative h-56 overflow-hidden">
                {event.image && (
                  <img
                    src={event.image}
                    alt={event.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
                <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-accentGold/40 text-accentGold text-[10px] font-bold uppercase tracking-wider">
                  {event.category}
                </span>
                {event.date && (
                  <span className="absolute bottom-4 right-4 text-white/80 text-xs font-semibold tracking-widest">
                    {event.date}
                  </span>
                )}
              </div>

              <div className="relative p-5 md:p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-7 h-[2px] bg-accentGold rounded-full group-hover:w-12 transition-all duration-500" />
                  <span className="text-[10px] text-accentGold uppercase tracking-[0.2em] font-bold">
                    Our Memories
                  </span>
                </div>
                <h3 className="font-display text-xl md:text-2xl font-bold text-white mb-3 group-hover:text-accentGold transition-colors duration-300">
                  {event.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {event.description}
                </p>
                <div className="mt-5 pt-4 border-t border-slate-700/70 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">
                    {event.date || 'Previous Event'}
                  </span>
                  <span className="text-accentCyan text-xs font-bold tracking-wider group-hover:translate-x-1 transition-transform">
                    DIY CLUB
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
