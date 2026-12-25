
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DEFAULT_SITE_CONTENT,
  type FestivalEvent,
} from '../types/siteContent';
import { EventDetailsPage } from '../components/EventDetailsPage';

export function EventDetailsRoute() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<FestivalEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      try {
        const response = await fetch('/api/site-content');

        const content = response.ok
          ? await response.json()
          : DEFAULT_SITE_CONTENT;

        const events = content?.events?.items
          ?? DEFAULT_SITE_CONTENT.events.items;

        const selectedEvent = events.find(
          (item: FestivalEvent) =>
            item.id === eventId && item.published,
        );

        if (active) {
          setEvent(selectedEvent ?? null);
        }
      } catch {
        const fallbackEvent = DEFAULT_SITE_CONTENT.events.items.find(
          (item) => item.id === eventId && item.published,
        );

        if (active) {
          setEvent(fallbackEvent ?? null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      active = false;
    };
  }, [eventId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08090C] text-white">
        Loading event details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#08090C] text-white px-4">
        <h1 className="text-3xl font-bold mb-4">
          Event Not Found
        </h1>
        <button
          onClick={() => navigate('/')}
          className="text-accentCyan underline"
        >
          Return to Homepage
        </button>
      </div>
    );
  }

  return (
    <EventDetailsPage
      event={event}
      onBack={() => navigate('/#events')}
    />
  );
}
