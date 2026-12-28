export interface FeaturedEventContent {
  title: string;
  description: string;
  poster: string;
  registrationUrl?: string;
  lumaEventId?: string;
}



export interface EventSectionLayout {
  desktopWidth: number;
  desktopHeight: number;
  mobileWidth: number;
  mobileHeight: number;
  padding: number;
  gap: number;
  imageWidth: number;
  imageHeight: number;
  imageFit: "cover" | "contain" | "fill";
  textAlign: "left" | "center" | "right";
}

export interface EventTimelineItem {
  id: string;
  time: string;
  title: string;
  description: string;
  tag: string;
  icon: string;
  image: string;
  layout: EventSectionLayout;
}

export interface EventGalleryItem {
  id: string;
  image: string;
  title: string;
  description: string;
  category: string;
  size: "small" | "medium" | "large";
  layout: EventSectionLayout;
}

export interface EventHighlightItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface EventPageContent {
  // Main event information
  heading: string;
  tagline: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  categoryLabel: string;

  // Main poster
  poster: string;
  posterCaption: string;
  posterLabel: string;

  // Event information labels
  dateLabel: string;
  timeLabel: string;
  venueLabel: string;
  exploreButtonText: string;

  // Highlight cards
  highlightsHeading: string;
  highlights: EventHighlightItem[];

  // Event Journey
  journeyEyebrow: string;
  journeyHeading: string;
  journeyDescription: string;
  journeySideNote: string;
  timeline: EventTimelineItem[];

  // Live Frames
  galleryEyebrow: string;
  galleryHeading: string;
  galleryDescription: string;
  gallerySideNote: string;
  gallery: EventGalleryItem[];

  // Ending section
  endingEyebrow: string;
  endingHeading: string;
  endingAccent: string;
  endingButtonText: string;

  // Layout controls
  heroLayout: EventSectionLayout;
  highlightsLayout: EventSectionLayout;
  journeyLayout: EventSectionLayout;
  galleryLayout: EventSectionLayout;
  endingLayout: EventSectionLayout;
}


const createDefaultLayout = (): EventSectionLayout => ({
  desktopWidth: 100,
  desktopHeight: 0,
  mobileWidth: 100,
  mobileHeight: 0,
  padding: 32,
  gap: 24,
  imageWidth: 50,
  imageHeight: 420,
  imageFit: "cover",
  textAlign: "left",
});

export function createDefaultEventPageContent(
  event: Pick<
    FestivalEvent,
    "title" | "category" | "date" | "description" | "image"
  >
): EventPageContent {
  return {
    heading: `${event.title.toUpperCase()} 2026`,
    tagline: "Innovate. Collaborate. Experience.",
    description: event.description,
    date: event.date || "Coming Soon",
    time: "09:00 AM onwards",
    venue: "GH Raisoni College, Pune",

    categoryLabel: event.category,
    poster: event.image,
    posterCaption: "Make Every Moment Count.",
    posterLabel: "THE EXPERIENCE",

    dateLabel: "DATE",
    timeLabel: "TIME",
    venueLabel: "VENUE",
    exploreButtonText: "Explore More Events",

    highlightsHeading: "The Experience",
    highlights: [
      {
        id: "community",
        icon: "users",
        title: "COMMUNITY",
        description: "Students Together",
      },
      {
        id: "experience",
        icon: "trophy",
        title: "EXPERIENCE",
        description: "Challenges & Awards",
      },
      {
        id: "memories",
        icon: "camera",
        title: "MEMORIES",
        description: "Captured Moments",
      },
    ],

    journeyEyebrow: "02 / THE EXPERIENCE",
    journeyHeading: "Event Journey.",
    journeyDescription:
      "Every moment has a story. Explore how the day unfolds.",
    journeySideNote: "FROM START TO FINISH ↗",

    timeline: [
      {
        id: "registration",
        time: "09:00 AM",
        title: "Registration & Welcome",
        description: "Welcome participants and get ready for the experience.",
        tag: "WELCOME",
        icon: "✦",
        image: "",
        layout: createDefaultLayout(),
      },
      {
        id: "opening",
        time: "10:00 AM",
        title: "Opening Ceremony",
        description: "Begin the event with an exciting opening ceremony.",
        tag: "CEREMONY",
        icon: "◈",
        image: "",
        layout: createDefaultLayout(),
      },
      {
        id: "activities",
        time: "11:00 AM",
        title: "Competitions & Activities",
        description: "Explore activities, challenges and competitions.",
        tag: "ACTIVITIES",
        icon: "⚡",
        image: "",
        layout: createDefaultLayout(),
      },
      {
        id: "showcase",
        time: "02:00 PM",
        title: "Showcase & Performances",
        description: "Experience creative showcases and performances.",
        tag: "SHOWCASE",
        icon: "✧",
        image: "",
        layout: createDefaultLayout(),
      },
      {
        id: "closing",
        time: "04:00 PM",
        title: "Awards & Closing",
        description: "Celebrate achievements and conclude the event.",
        tag: "CELEBRATION",
        icon: "🏆",
        image: "",
        layout: createDefaultLayout(),
      },
    ],

    galleryEyebrow: "03 / MOMENTS CAPTURED",
    galleryHeading: "The Live Frames.",
    galleryDescription:
      "A collection of moments, people and experiences that made this event unforgettable.",
    gallerySideNote: "SCROLL THROUGH MEMORIES ↘",

    gallery: [
      {
        id: "grand-gathering",
        image:
          "https://images.unsplash.com/photo-1511795409834-ef04bbd61622",
        title: "The Grand Gathering",
        description: "A gathering filled with energy and excitement.",
        category: "THE EVENT",
        size: "large",
        layout: createDefaultLayout(),
      },
      {
        id: "ideas-in-action",
        image:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94",
        title: "Ideas in Action",
        description: "Creative ideas turning into reality.",
        category: "CREATIVITY",
        size: "small",
        layout: createDefaultLayout(),
      },
      {
        id: "team-collaboration",
        image:
          "https://images.unsplash.com/photo-1521737711867-e3b97375f902",
        title: "Team Collaboration",
        description: "Teams working together and learning.",
        category: "TEAMWORK",
        size: "small",
        layout: createDefaultLayout(),
      },
      {
        id: "moments-on-stage",
        image:
          "https://images.unsplash.com/photo-1475721027785-f74eccf877e2",
        title: "Moments on Stage",
        description: "Memorable moments from the stage.",
        category: "HIGHLIGHTS",
        size: "medium",
        layout: createDefaultLayout(),
      },
      {
        id: "memories-together",
        image:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4",
        title: "Memories Together",
        description: "Memories created with the community.",
        category: "MEMORIES",
        size: "medium",
        layout: createDefaultLayout(),
      },
    ],

    endingEyebrow: "THE STORY DOESN'T END HERE",
    endingHeading: "More Events.",
    endingAccent: "More Memories.",
    endingButtonText: "Explore More Events",

    heroLayout: createDefaultLayout(),
    highlightsLayout: createDefaultLayout(),
    journeyLayout: createDefaultLayout(),
    galleryLayout: createDefaultLayout(),
    endingLayout: createDefaultLayout(),
  };
}


export function ensureEventPageDetails(
  event: FestivalEvent
): FestivalEvent {
  return {
    ...event,
    details:
      event.details ?? createDefaultEventPageContent(event),
  };
}


export interface FestivalEvent {
  id: string;
  title: string;
  category: string;
  date: string;
  description: string;
  image: string;
  published: boolean;
  details?: EventPageContent;
}


export interface CommunityCard {
  id: string;
  title: string;
  description: string;
  buttonLabel: string;
  url: string;
}

export interface SiteContent {
  hero: FeaturedEventContent;
  events: {
    eyebrow: string;
    heading: string;
    description: string;
    items: FestivalEvent[];
  };
  community: {
    eyebrow: string;
    heading: string;
    description: string;
    cards: CommunityCard[];
  };
  footer: {
    clubName: string;
    tagline: string;
    description: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    title: 'Innovate, Collaborate, and Elevate',
    description: 'Bridging engineering, technical skills, and creative physical arts through a student-run platform that encourages practical, hands-on projects, real-world problem-solving, and sustainable innovation.',
    poster: '',
    registrationUrl: 'https://luma.com/event/evt-peXOS1ijIFIJ1ja',
    lumaEventId: 'evt-peXOS1ijIFIJ1ja',
  },
  events: {
    eyebrow: 'EVENTS & FESTIVALS',
    heading: 'Moments That Made Us',
    description: 'Explore the creativity, innovation, teamwork, and unforgettable experiences of the DIY Club.',
    items: [
      {
        id: 'diy-mega-fest',
        title: 'DIY Mega Fest',
        category: 'Campus Festival',
        date: '2026',
        description: 'A celebration of technical creativity, competitive activities, live arts, and student innovation.',
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85',
        published: true,
      },
      {
        id: 'devclash',
        title: 'DevClash',
        category: 'Hackathon & Coding',
        date: '2026',
        description: 'A coding experience where students transform creative ideas into innovative technological solutions.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85',
        published: true,
      },
      {
        id: 'canvas-clash',
        title: 'Canvas Clash',
        category: 'Creative Arts',
        date: '2026',
        description: 'A platform for student artists to showcase imagination, artistic expression, and creative talent.',
        image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=85',
        published: true,
      },
    ],
  },
  community: {
    eyebrow: 'COMMUNITY & ACTION',
    heading: 'Let’s Create Something Together',
    description: 'Have an idea, want to collaborate, or ready to participate? Connect with the DIY Club and become part of a community that innovates, collaborates, and elevates.',
    cards: [
      { id: 'registration', title: 'Event Registration', description: 'Register for upcoming hands-on bootcamps, maker workshops, coding sprints, and DIY Club events.', buttonLabel: 'Register Now', url: 'https://forms.gle/diyclubghrcemregistration' },
      { id: 'whatsapp', title: 'WhatsApp Community', description: 'Join the official club WhatsApp group for announcements, team collaborations, project help, and discussions.', buttonLabel: 'Join Our Community', url: 'https://chat.whatsapp.com/invite/DIYClubGHRCEM' },
      { id: 'instagram', title: 'Instagram Journey', description: 'Follow our visual journey, creative process, behind-the-scenes glimpses, and live updates during festival days.', buttonLabel: 'Follow Our Journey', url: 'https://instagram.com/diyclub_ghrcem' },
      { id: 'linkedin', title: 'LinkedIn — DIY Club GHRCEM Pune', description: 'Connect for official recruitment notices, industry project timelines, certifications, and bootcamp registrations.', buttonLabel: 'Stay Connected', url: 'https://www.linkedin.com/company/diy-club-ghrcem-pune' },
    ],
  },
  footer: {
    clubName: 'DIY CLUB GHRCEM',
    tagline: 'Innovate, Collaborate, and Elevate',
    description: 'Bridging engineering, technical skills, and creative physical arts through a student-run platform that encourages practical, hands-on projects, real-world problem-solving, and sustainable innovation.',
  },
};
