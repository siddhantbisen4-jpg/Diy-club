export interface PastEventItem {
  id: string;
  title: string;
  category: string;
  year: number;
  description: string;
  /**
   * Ordered list of photo URLs shown inside this tile's independent carousel.
   * Replace any URL below with your own event photography (or paths in /public/assets/...).
   */
  images: string[];
  /**
   * Optional ID matching an entry in data/site-content.json events.items
   * so clicking the tile opens /events/:eventRouteId.
   */
  eventRouteId?: string;
}

export const DEFAULT_PAST_EVENT_YEAR = 2026;

/**
 * Structured past events grouped by year.
 * To add a new year or event, simply add an entry here.
 */
export const PAST_EVENTS_BY_YEAR: Record<number, PastEventItem[]> = {
  2026: [
    {
      id: 'lamp-decor-2026',
      title: 'Lamp Decor',
      category: 'Creative Craft',
      year: 2026,
      description: 'Handcrafted ambient lamps blending recycled materials with warm LED circuits.',
      images: [
        'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'cartoon-clash-2026',
      title: 'Cartoon Clash',
      category: 'Campus Festival',
      year: 2026,
      description: 'A lively festival celebrating pop art, live sketching, and student innovation.',
      eventRouteId: 'diy-mega-fest',
      images: [
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'sky-lantern-2026',
      title: 'Sky Lantern Making',
      category: 'Workshop',
      year: 2026,
      description: 'An evening hands-on workshop crafting eco-friendly lanterns with glowing frames.',
      images: [
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'origami-tech-2026',
      title: 'Origami Tech Art',
      category: 'Design & Maker',
      year: 2026,
      description: 'Folding geometric paper sculptures wired with micro-LEDs and touch sensors.',
      images: [
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1456086272160-b28b0645b729?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1000&q=85',
      ],
    },
  ],
  2025: [
    {
      id: 'devclash-2025',
      title: 'DevClash',
      category: 'Hackathon & Coding',
      year: 2025,
      description: 'A high-energy coding sprint turning bold student ideas into working prototypes.',
      eventRouteId: 'devclash',
      images: [
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'canvas-clash-2025',
      title: 'Canvas Clash',
      category: 'Creative Arts',
      year: 2025,
      description: 'Expressive live painting and mixed-media challenges across the campus courtyard.',
      eventRouteId: 'canvas-clash',
      images: [
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'eco-craft-2025',
      title: 'Eco-Craft Lab',
      category: 'Sustainability',
      year: 2025,
      description: 'Upcycling studio transforming campus waste into practical deskware and art.',
      images: [
        'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'mini-drone-2025',
      title: 'Mini Drone Build',
      category: 'Aero & Tech',
      year: 2025,
      description: 'Hands-on assembly and flight tuning of lightweight campus quadcopters.',
      images: [
        'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1000&q=85',
      ],
    },
  ],
  2024: [
    {
      id: 'bot-build-2024',
      title: 'Bot Build Sprint',
      category: 'Robotics',
      year: 2024,
      description: 'Teams assembled, wired, and raced autonomous mini-rovers in 24 hours.',
      images: [
        'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'origami-design-2024',
      title: 'Origami & Design',
      category: 'Design Lab',
      year: 2024,
      description: 'Geometric paper engineering exploring structural folds and lighting aesthetics.',
      images: [
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1456086272160-b28b0645b729?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'solar-expo-2024',
      title: 'Solar Mini-Car Expo',
      category: 'Green Tech',
      year: 2024,
      description: 'Student-built solar vehicles competing on speed, efficiency, and chassis design.',
      images: [
        'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?auto=format&fit=crop&w=1000&q=85',
      ],
    },
    {
      id: 'neon-sign-2024',
      title: 'Neon Sign Craft',
      category: 'LED Workshop',
      year: 2024,
      description: 'Bending flexible LED neon tubes into custom glowing club and room signs.',
      images: [
        'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1000&q=85',
      ],
    },
  ],
};

/** Years sorted descending (newest first: 2026, 2025, 2024, ...) */
export const PAST_EVENT_YEARS: number[] = Object.keys(PAST_EVENTS_BY_YEAR)
  .map(Number)
  .sort((a, b) => b - a);
