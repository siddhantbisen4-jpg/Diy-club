import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  DEFAULT_SITE_CONTENT,
  ensureEventPageDetails,
  type CommunityCard,
  type EventPageContent,
  type EventTimelineItem,
  type EventGalleryItem,
  type EventHighlightItem,
  type FestivalEvent,
  type SiteContent,
} from "../types/siteContent";

type AdminStatus = { configured?: boolean; usesEnvKey?: boolean };
type Tab = "home" | "events" | "eventPages" | "community" | "registrations" | "footer";
type RegistrationRecord = {
  id?: string;
  fullName: string;
  contact: string;
  branchYear: string;
  domain: string;
  date: string;
  source?: "luma" | "form";
  eventId?: string;
  eventTitle?: string;
  registrationUrl?: string;
  transactionId?: string;
};

const inputClass =
  "w-full rounded-xl border border-white/40 bg-white/15 px-4 py-3 text-sm text-white placeholder:text-white/70 outline-none transition focus:border-white focus:bg-white/25 focus:ring-2 focus:ring-white/40";
const labelClass =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-white";

const pageClass =
  "min-h-screen bg-gradient-to-br from-sky-500 via-indigo-500 to-fuchsia-500 text-white";
const glassCard =
  "border border-white/30 bg-white/15 backdrop-blur-md shadow-lg";
const primaryBtn =
  "rounded-xl border border-white/60 bg-white/25 font-bold text-white transition hover:bg-white/35";

async function readImage(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
    throw new Error("Choose a PNG, JPG, or WEBP image.");
  if (file.size > 4 * 1024 * 1024)
    throw new Error("Each image must be smaller than 4 MB.");
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Could not read image."));
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard() {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [key, setKey] = useState("");
  const [claimKey, setClaimKey] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [tab, setTab] = useState<Tab>("home");
  const [selectedEventId, setSelectedEventId] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [resolvingLuma, setResolvingLuma] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/status", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("Could not check admin setup status.");
        return response.json() as Promise<AdminStatus>;
      })
      .then((result) => {
        if (active) setStatus(result);
      })
      .catch(() => {
        if (active)
          setError(
            "Cannot reach the server. Start the project with npm run dev.",
          );
      });
    return () => {
      active = false;
    };
  }, []);

  const requestHeaders = useMemo(
    () => ({ "Content-Type": "application/json", "x-admin-key": key }),
    [key],
  );

  const update = <K extends keyof SiteContent>(
    section: K,
    value: SiteContent[K],
  ) => setContent((prev) => ({ ...prev, [section]: value }));

  const loadRegistrations = async (adminKey = key) => {
    setLoadingRegistrations(true);
    try {
      const response = await fetch("/api/admin/registrations", {
        headers: { "x-admin-key": adminKey },
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not load registrations.");
      }
      setRegistrations(Array.isArray(result.registrations) ? result.registrations : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load registrations.");
    } finally {
      setLoadingRegistrations(false);
    }
  };

  const resolveLumaEventId = async () => {
    const url = (content.hero.registrationUrl || "").trim();
    if (!url) {
      setError("Paste a Luma event URL first (e.g. https://luma.com/event/evt-peXOS1ijIFIJ1ja).");
      return;
    }
    setResolvingLuma(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/luma/resolve?url=${encodeURIComponent(url)}`, {
        headers: { "x-admin-key": key },
      });
      const result = await response.json();
      if (!response.ok || !result.eventId) {
        throw new Error(result.error || "Could not resolve Luma Event ID.");
      }
      update("hero", { ...content.hero, lumaEventId: result.eventId });
      setMessage(`Resolved Luma Event ID: ${result.eventId}. Click "Save & publish changes" to apply.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not resolve Luma Event ID.");
    } finally {
      setResolvingLuma(false);
    }
  };

  



  const loadDashboard = async (adminKey = key) => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/site-content", {
        headers: { "x-admin-key": adminKey },
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not open the dashboard.");
      setContent({
        ...DEFAULT_SITE_CONTENT,
        ...result.content,

        hero: {
          ...DEFAULT_SITE_CONTENT.hero,
          ...result.content?.hero,
        },

        events: {
          ...DEFAULT_SITE_CONTENT.events,
          ...result.content?.events,

          items: (
            result.content?.events?.items ?? DEFAULT_SITE_CONTENT.events.items
          ).map((event: FestivalEvent) => ensureEventPageDetails(event)),
        },

        community: {
          ...DEFAULT_SITE_CONTENT.community,
          ...result.content?.community,
        },

        footer: {
          ...DEFAULT_SITE_CONTENT.footer,
          ...result.content?.footer,
        },
      });

      const firstEvent =
        result.content?.events?.items?.[0] ??
        DEFAULT_SITE_CONTENT.events.items[0];

      setSelectedEventId(firstEvent?.id ?? "");
      setAuthorized(true);
      void loadRegistrations(adminKey);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Dashboard could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  };

  const claimAdmin = async () => {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: claimKey }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409 || response.status === 403) {
          // The first admin key was already created (or is supplied by the server environment).
          // Switch to the existing-key sign-in form instead of leaving the user on setup.
          setStatus({ configured: true, usesEnvKey: response.status === 403 });
          setClaimKey("");
          setError(
            "An admin key is already configured. Enter your existing admin key to sign in.",
          );
          return;
        }
        throw new Error(result.error || "Could not set the admin key.");
      }
      setKey(claimKey);
      setClaimKey("");
      setStatus({ configured: true });
      await loadDashboard(claimKey);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not set the admin key.");
    } finally {
      setLoading(false);
    }
  };

  const saveAll = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/site-content", {
        method: "PUT",
        headers: requestHeaders,
        body: JSON.stringify({ content }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save website content.");
      setContent(result.content);
      setMessage("Changes saved and published to the website.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not save website content.",
      );
    } finally {
      setSaving(false);
    }
  };

  const addEvent = () =>
    update("events", {
      ...content.events,
      items: [
        ...content.events.items,
        {
          id: crypto.randomUUID(),
          title: "",
          category: "Festival",
          date: "",
          description: "",
          image: "",
          published: false,
        },
      ],
    });
  const patchEvent = (id: string, patch: Partial<FestivalEvent>) =>
    update("events", {
      ...content.events,
      items: content.events.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    });

  const selectedEvent =
    content.events.items.find((event) => event.id === selectedEventId) ??
    content.events.items[0];

const selectedEventDetails = selectedEvent
  ? ensureEventPageDetails(selectedEvent).details!
  : null;
 
  const removeEvent = (id: string) =>
    update("events", {
      ...content.events,
      items: content.events.items.filter((item) => item.id !== id),
    });
    // Update the selected event's page content
const patchSelectedDetails = (
  patch: Partial<EventPageContent>,
) => {
  if (!selectedEvent) return;

  const details = ensureEventPageDetails(selectedEvent).details!;

  patchEvent(selectedEvent.id, {
    details: {
      ...details,
      ...patch,
    },
  });
};

// Update an individual timeline item
const patchTimelineItem = (
  id: string,
  patch: Partial<EventTimelineItem>,
) => {
  if (!selectedEventDetails) return;

  patchSelectedDetails({
    timeline: selectedEventDetails.timeline.map((item) =>
      item.id === id ? { ...item, ...patch } : item,
    ),
  });
};

// Add a new timeline item
const addTimelineItem = () => {
  if (!selectedEventDetails) return;

  patchSelectedDetails({
    timeline: [
      ...selectedEventDetails.timeline,
      {
        id: crypto.randomUUID(),
        time: "",
        title: "New Journey Step",
        description: "",
        tag: "NEW",
        icon: "✦",
        image: "",
        layout: {
          ...selectedEventDetails.heroLayout,
        },
      },
    ],
  });
};

// Delete a timeline item
const removeTimelineItem = (id: string) => {
  if (!selectedEventDetails) return;

  patchSelectedDetails({
    timeline: selectedEventDetails.timeline.filter(
      (item) => item.id !== id,
    ),
  });
};

// Update an individual gallery item
const patchGalleryItem = (
  id: string,
  patch: Partial<EventGalleryItem>,
) => {
  if (!selectedEventDetails) return;

  patchSelectedDetails({
    gallery: selectedEventDetails.gallery.map((item) =>
      item.id === id ? { ...item, ...patch } : item,
    ),
  });
};

// Add a gallery item
const addGalleryItem = () => {
  if (!selectedEventDetails) return;

  patchSelectedDetails({
    gallery: [
      ...selectedEventDetails.gallery,
      {
        id: crypto.randomUUID(),
        image: "",
        title: "New Memory",
        description: "",
        category: "EVENT",
        size: "medium",
        layout: {
          ...selectedEventDetails.heroLayout,
        },
      },
    ],
  });
};

// Delete a gallery item
const removeGalleryItem = (id: string) => {
  if (!selectedEventDetails) return;

  patchSelectedDetails({
    gallery: selectedEventDetails.gallery.filter(
      (item) => item.id !== id,
    ),
  });
};

// Update an individual highlight card
const patchHighlightItem = (
  id: string,
  patch: Partial<EventHighlightItem>,
) => {
  if (!selectedEventDetails) return;

  patchSelectedDetails({
    highlights: selectedEventDetails.highlights.map((item) =>
      item.id === id ? { ...item, ...patch } : item,
    ),
  });
};

  const patchCard = (id: string, patch: Partial<CommunityCard>) =>
    update("community", {
      ...content.community,
      cards: content.community.cards.map((card) =>
        card.id === id ? { ...card, ...patch } : card,
      ),
    });
  const addCommunityCard = () =>
    update("community", {
      ...content.community,
      cards: [
        ...content.community.cards,
        {
          id: `community-${Date.now()}`,
          title: "",
          description: "",
          buttonLabel: "Learn more",
          url: "",
        },
      ],
    });
  const removeCommunityCard = (id: string) =>
    update("community", {
      ...content.community,
      cards: content.community.cards.filter((card) => card.id !== id),
    });

  if (!authorized)
    return (
      <main
        style={{ colorScheme: "dark" }}
        className={`${pageClass} px-4 py-12`}
      >
        <div className={`mx-auto max-w-md rounded-3xl p-7 ${glassCard}`}>
          <a
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-white hover:underline"
          >
            <ArrowLeft size={16} /> Back to website
          </a>
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-[.25em] text-white">
              DIY CLUB GHRCEM
            </span>
            <h1 className="mt-2 text-3xl font-black text-white">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-white">
              Sign in with your existing admin key to manage website content.
            </p>
          </div>
          {status === null ? (
            <p className="text-sm text-white">Checking admin setup…</p>
          ) : status.configured === false && !status.usesEnvKey ? (
            <>
              <label className={labelClass}>Create first admin key</label>
              <input
                className={inputClass}
                type="password"
                value={claimKey}
                onChange={(e) => setClaimKey(e.target.value)}
                placeholder="Choose a secure admin key"
              />
              <button
                onClick={claimAdmin}
                disabled={loading || claimKey.length < 4}
                className={`mt-4 w-full px-4 py-3 disabled:opacity-40 ${primaryBtn}`}
              >
                {loading ? "Setting up…" : "Create admin key"}
              </button>
            </>
          ) : (
            <>
              <label className={labelClass}>Admin key</label>
              <div className="relative">
                <input
                  className={`${inputClass} pr-12`}
                  type={showKey ? "text" : "password"}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && loadDashboard()}
                  placeholder="Enter admin key"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-3 top-3 text-white"
                >
                  {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <button
                onClick={() => loadDashboard()}
                disabled={loading || !key.trim()}
                className={`mt-4 w-full px-4 py-3 disabled:opacity-40 ${primaryBtn}`}
              >
                {loading ? "Checking…" : "Open dashboard"}
              </button>
            </>
          )}
          {error && (
            <p className="mt-4 rounded-xl border border-white/40 bg-rose-600/60 p-3 text-sm text-white">
              {error}
            </p>
          )}
          <p className="mt-6 text-xs leading-relaxed text-white">
            Keep your admin key private. Do not share it with website visitors.
          </p>
        </div>
      </main>
    );

  const tabs: { id: Tab; label: string }[] = [
    { id: "home", label: "Home & featured event" },
    { id: "events", label: "Events & festivals" },
    { id: "eventPages", label: "Event Pages" },
    { id: "community", label: "Community & action" },
    { id: "registrations", label: `Registrations (${registrations.length})` },
    { id: "footer", label: "Footer" },
  ];
  const updateImage = async (
    file: File | undefined,
    setter: (value: string) => void,
  ) => {
    if (!file) return;
    try {
      setter(await readImage(file));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image upload failed.");
    }
  };

  return (
    <main
      style={{ colorScheme: "dark" }}
      className={`${pageClass} px-3 py-5 sm:px-6 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <header
          className={`mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 ${glassCard}`}
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-[.25em] text-white">
              DIY CLUB GHRCEM
            </span>
            <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
              Website Control Centre
            </h1>
            <p className="mt-1 text-xs text-white">
              Manage the content displayed on your public website.
            </p>
          </div>
          <div className="flex gap-2">
            <a
              href="/"
              className="rounded-xl border border-white/40 px-4 py-2 text-sm text-white hover:border-white hover:bg-white/20"
            >
              View website
            </a>
            <button
              onClick={() => {
                setAuthorized(false);
                setKey("");
              }}
              className="flex items-center gap-2 rounded-xl border border-white/40 px-4 py-2 text-sm text-white hover:border-white hover:bg-white/20"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </header>
        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <nav className="flex gap-2 overflow-x-auto lg:flex-col">
            {tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setError("");
                  setMessage("");
                }}
                className={`whitespace-nowrap rounded-xl border px-4 py-3 text-left text-sm font-semibold text-white transition ${
                  tab === item.id
                    ? "border-white bg-white/30 shadow-md"
                    : "border-white/30 bg-white/10 hover:bg-white/20"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <section
            className={`min-w-0 rounded-2xl p-4 text-white sm:p-6 ${glassCard}`}
          >
            {tab === "home" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Home & featured event
                  </h2>
                  <p className="mt-1 text-sm text-white">
                    These fields update the main homepage event text and poster.
                  </p>
                </div>
                <div>
                  <label className={labelClass}>Tagline / heading</label>
                  <input
                    className={inputClass}
                    maxLength={120}
                    value={content.hero.title}
                    onChange={(e) =>
                      update("hero", { ...content.hero, title: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Event description</label>
                  <textarea
                    className={inputClass}
                    rows={5}
                    maxLength={1200}
                    value={content.hero.description}
                    onChange={(e) =>
                      update("hero", {
                        ...content.hero,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Featured event poster (PNG, JPG, WEBP · max 4 MB)
                  </label>
                  <input
                    className={inputClass}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      updateImage(e.target.files?.[0], (poster) =>
                        update("hero", { ...content.hero, poster }),
                      )
                    }
                  />
                  {content.hero.poster && (
                    <div className="mt-3 flex flex-wrap items-start gap-3">
                      <img
                        src={content.hero.poster}
                        alt="Featured poster preview"
                        className="max-h-72 max-w-full rounded-xl border border-white/40 object-contain"
                      />
                      <button
                        onClick={() =>
                          update("hero", { ...content.hero, poster: "" })
                        }
                        className="rounded-lg border border-white/50 bg-rose-600/60 px-3 py-2 text-xs text-white hover:bg-rose-600/80"
                      >
                        Remove poster
                      </button>
                    </div>
                  )}
                </div>
                <div className="rounded-2xl border border-white/30 bg-white/10 p-4 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Embedded Luma Registration
                    </h3>
                    <p className="mt-1 text-xs text-white/85">
                      When a Luma Event ID is configured, clicking &ldquo;Register for Event&rdquo; below the homepage poster opens the Luma form directly inside your website instead of redirecting away.
                    </p>
                  </div>
                  <div>
                    <label className={labelClass}>Luma Event Link (URL)</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        className={inputClass}
                        type="url"
                        placeholder="https://luma.com/event/evt-peXOS1ijIFIJ1ja"
                        value={content.hero.registrationUrl ?? ""}
                        onChange={(e) =>
                          update("hero", {
                            ...content.hero,
                            registrationUrl: e.target.value,
                          })
                        }
                      />
                      <button
                        type="button"
                        onClick={() => void resolveLumaEventId()}
                        disabled={resolvingLuma}
                        className={`whitespace-nowrap px-4 py-3 text-xs disabled:opacity-50 ${primaryBtn}`}
                      >
                        {resolvingLuma ? "Resolving…" : "Resolve Embed ID"}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Luma Event ID</label>
                    <input
                      className={inputClass}
                      type="text"
                      placeholder="evt-peXOS1ijIFIJ1ja"
                      value={content.hero.lumaEventId ?? ""}
                      onChange={(e) =>
                        update("hero", {
                          ...content.hero,
                          lumaEventId: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            )}
            {tab === "events" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Events & festivals
                    </h2>
                    <p className="mt-1 text-sm text-white">
                      Create event cards with a poster, heading, category, date,
                      and description. Only published events appear publicly.
                    </p>
                  </div>
                  <button
                    onClick={addEvent}
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm ${primaryBtn}`}
                  >
                    <Plus size={16} /> Add event
                  </button>
                </div>
                <div className="grid gap-4">
                  {content.events.items.length === 0 && (
                    <p className="rounded-xl border border-dashed border-white/50 p-6 text-center text-sm text-white">
                      No events added yet. Select “Add event” to create the
                      first one.
                    </p>
                  )}
                  {content.events.items.map((event, index) => (
                    <article
                      key={event.id}
                      className="rounded-2xl border border-white/30 bg-white/10 p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <b className="text-sm text-white">Event {index + 1}</b>
                        <button
                          onClick={() => removeEvent(event.id)}
                          className="flex items-center gap-1 rounded-lg bg-rose-600/60 px-2 py-1 text-xs text-white hover:bg-rose-600/80"
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>Event heading</label>
                          <input
                            className={inputClass}
                            value={event.title}
                            onChange={(e) =>
                              patchEvent(event.id, { title: e.target.value })
                            }
                            placeholder="e.g. DIY Mega Fest"
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Category</label>
                          <input
                            className={inputClass}
                            value={event.category}
                            onChange={(e) =>
                              patchEvent(event.id, { category: e.target.value })
                            }
                            placeholder="e.g. Annual Festival"
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Event date</label>
                          <input
                            className={inputClass}
                            type="text"
                            value={event.date}
                            onChange={(e) =>
                              patchEvent(event.id, { date: e.target.value })
                            }
                            placeholder="e.g. 20 December 2026"
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            Poster / photo (max 4 MB)
                          </label>
                          <input
                            className={inputClass}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) =>
                              updateImage(e.target.files?.[0], (image) =>
                                patchEvent(event.id, { image }),
                              )
                            }
                          />
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className={labelClass}>Description</label>
                        <textarea
                          className={inputClass}
                          rows={3}
                          value={event.description}
                          onChange={(e) =>
                            patchEvent(event.id, {
                              description: e.target.value,
                            })
                          }
                          placeholder="Describe the event…"
                        />
                      </div>
                      {event.image && (
                        <img
                          src={event.image}
                          alt={`${event.title || "Event"} preview`}
                          className="mt-3 max-h-52 max-w-full rounded-xl border border-white/40 object-contain"
                        />
                      )}
                      <label className="mt-4 flex items-center gap-2 text-sm text-white">
                        <input
                          type="checkbox"
                          checked={event.published}
                          onChange={(e) =>
                            patchEvent(event.id, {
                              published: e.target.checked,
                            })
                          }
                        />{" "}
                        Publish this event on the website
                      </label>
                    </article>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Section heading</label>
                    <input
                      className={inputClass}
                      value={content.events.heading}
                      onChange={(e) =>
                        update("events", {
                          ...content.events,
                          heading: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Small section label</label>
                    <input
                      className={inputClass}
                      value={content.events.eyebrow}
                      onChange={(e) =>
                        update("events", {
                          ...content.events,
                          eyebrow: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Section introduction</label>
                    <textarea
                      className={inputClass}
                      rows={2}
                      value={content.events.description}
                      onChange={(e) =>
                        update("events", {
                          ...content.events,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            )}

           
{tab === "eventPages" && (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-bold text-white">
        Individual Event Pages
      </h2>
      <p className="mt-1 text-sm text-white">
        Manage each event's separate details page. These changes do not
        modify the homepage event card.
      </p>
    </div>

    <div className="rounded-2xl border border-white/30 bg-white/10 p-4">
      <label className={labelClass}>Select Event</label>
      <select
        className={inputClass}
        value={selectedEvent?.id ?? ""}
        onChange={(e) => setSelectedEventId(e.target.value)}
      >
        {content.events.items.map((event) => (
          <option key={event.id} value={event.id} className="text-black">
            {event.title || "Untitled Event"}
          </option>
        ))}
      </select>
    </div>

    {!selectedEvent || !selectedEventDetails ? (
      <p className="rounded-xl border border-white/30 bg-white/10 p-5 text-sm text-white">
        No events available. First create an event in the Events & Festivals tab.
      </p>
    ) : (
      <>
        {/* EVENT PAGE TEXT CONTENT */}
        <div className={`rounded-2xl p-5 ${glassCard}`}>
          <h3 className="mb-5 text-lg font-black text-white">
            Event Page Content
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Main Heading</label>
              <input
                className={inputClass}
                value={selectedEventDetails.heading}
                onChange={(e) =>
                  patchSelectedDetails({ heading: e.target.value })
                }
                placeholder="DIY MEGA FEST 2026"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Tagline</label>
              <input
                className={inputClass}
                value={selectedEventDetails.tagline}
                onChange={(e) =>
                  patchSelectedDetails({ tagline: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass}
                rows={4}
                value={selectedEventDetails.description}
                onChange={(e) =>
                  patchSelectedDetails({ description: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Event Date</label>
              <input
                className={inputClass}
                value={selectedEventDetails.date}
                onChange={(e) =>
                  patchSelectedDetails({ date: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Event Time</label>
              <input
                className={inputClass}
                value={selectedEventDetails.time}
                onChange={(e) =>
                  patchSelectedDetails({ time: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Venue</label>
              <input
                className={inputClass}
                value={selectedEventDetails.venue}
                onChange={(e) =>
                  patchSelectedDetails({ venue: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Category / Eyebrow</label>
              <input
                className={inputClass}
                value={selectedEventDetails.categoryLabel}
                onChange={(e) =>
                  patchSelectedDetails({ categoryLabel: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Explore Button Text</label>
              <input
                className={inputClass}
                value={selectedEventDetails.exploreButtonText}
                onChange={(e) =>
                  patchSelectedDetails({
                    exploreButtonText: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Date Label</label>
              <input
                className={inputClass}
                value={selectedEventDetails.dateLabel}
                onChange={(e) =>
                  patchSelectedDetails({ dateLabel: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Time Label</label>
              <input
                className={inputClass}
                value={selectedEventDetails.timeLabel}
                onChange={(e) =>
                  patchSelectedDetails({ timeLabel: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Venue Label</label>
              <input
                className={inputClass}
                value={selectedEventDetails.venueLabel}
                onChange={(e) =>
                  patchSelectedDetails({ venueLabel: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* HERO POSTER */}
        <div className={`rounded-2xl p-5 ${glassCard}`}>
          <h3 className="mb-4 text-lg font-black text-white">
            Main Event Poster
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Poster Label</label>
              <input
                className={inputClass}
                value={selectedEventDetails.posterLabel}
                onChange={(e) =>
                  patchSelectedDetails({ posterLabel: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Poster Caption</label>
              <input
                className={inputClass}
                value={selectedEventDetails.posterCaption}
                onChange={(e) =>
                  patchSelectedDetails({ posterCaption: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Upload Poster (PNG, JPG, WEBP · max 4 MB)
              </label>
              <input
                className={inputClass}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) =>
                  updateImage(e.target.files?.[0], (poster) =>
                    patchSelectedDetails({ poster }),
                  )
                }
              />
            </div>
          </div>

          {selectedEventDetails.poster && (
            <div className="mt-4">
              <img
                src={selectedEventDetails.poster}
                alt="Event poster preview"
                className="max-h-80 max-w-full rounded-xl border border-white/40 object-contain"
              />

              <button
                type="button"
                onClick={() => patchSelectedDetails({ poster: "" })}
                className="mt-3 rounded-lg bg-rose-600/70 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600"
              >
                Remove Poster
              </button>
            </div>
          )}
        </div>
      </>
    )}
  </div>
)}

              

            {tab === "community" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Community & action
                    </h2>
                    <p className="mt-1 text-sm text-white">
                      Edit the section introduction and each community/action
                      card.
                    </p>
                  </div>
                  <button
                    onClick={addCommunityCard}
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm ${primaryBtn}`}
                  >
                    <Plus size={16} /> Add action card
                  </button>
                </div>
                <div className="grid gap-3">
                  <div>
                    <label className={labelClass}>Small section label</label>
                    <input
                      className={inputClass}
                      value={content.community.eyebrow}
                      onChange={(e) =>
                        update("community", {
                          ...content.community,
                          eyebrow: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Section heading</label>
                    <input
                      className={inputClass}
                      value={content.community.heading}
                      onChange={(e) =>
                        update("community", {
                          ...content.community,
                          heading: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Introduction</label>
                    <textarea
                      className={inputClass}
                      rows={3}
                      value={content.community.description}
                      onChange={(e) =>
                        update("community", {
                          ...content.community,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                {content.community.cards.map((card) => (
                  <article
                    key={card.id}
                    className="rounded-2xl border border-white/30 bg-white/10 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-bold text-white">{card.id}</h3>
                      <button
                        onClick={() => removeCommunityCard(card.id)}
                        className="flex items-center gap-1 rounded-lg bg-rose-600/60 px-2 py-1 text-xs text-white hover:bg-rose-600/80"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Card heading</label>
                        <input
                          className={inputClass}
                          value={card.title}
                          onChange={(e) =>
                            patchCard(card.id, { title: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Button label</label>
                        <input
                          className={inputClass}
                          value={card.buttonLabel}
                          onChange={(e) =>
                            patchCard(card.id, { buttonLabel: e.target.value })
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Description</label>
                        <textarea
                          className={inputClass}
                          rows={2}
                          value={card.description}
                          onChange={(e) =>
                            patchCard(card.id, { description: e.target.value })
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Link URL</label>
                        <input
                          className={inputClass}
                          value={card.url}
                          onChange={(e) =>
                            patchCard(card.id, { url: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {tab === "registrations" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Saved Registrations
                    </h2>
                    <p className="mt-1 text-sm text-white/90">
                      Tracks Luma embed completions and fallback form submissions saved in <code className="rounded bg-white/15 px-1.5 py-0.5 text-xs">data/registrations.json</code>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadRegistrations()}
                    disabled={loadingRegistrations}
                    className={`px-4 py-2.5 text-xs disabled:opacity-50 ${primaryBtn}`}
                  >
                    {loadingRegistrations ? "Refreshing…" : "Refresh list"}
                  </button>
                </div>
                {registrations.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/40 p-6 text-center text-sm text-white/90">
                    No registrations recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-white/30 bg-white/10">
                    <table className="w-full text-left text-xs text-white">
                      <thead className="border-b border-white/25 bg-white/10 uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="px-4 py-3">Source</th>
                          <th className="px-4 py-3">Event / Name</th>
                          <th className="px-4 py-3">Contact / ID</th>
                          <th className="px-4 py-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/15">
                        {registrations.map((entry, idx) => (
                          <tr key={entry.id || `${entry.date}-${idx}`}>
                            <td className="px-4 py-3 font-bold uppercase">
                              {entry.source === "luma" ? "Luma" : "Form"}
                            </td>
                            <td className="px-4 py-3">
                              {entry.source === "luma"
                                ? entry.eventTitle || "Featured Event"
                                : `${entry.fullName} (${entry.branchYear})`}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-white/85">
                              {entry.source === "luma"
                                ? entry.transactionId || entry.eventId || "Confirmed"
                                : entry.contact}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-white/85">
                              {new Date(entry.date).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            {tab === "footer" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Footer content
                  </h2>
                  <p className="mt-1 text-sm text-white">
                    Change the club name, footer tagline, and description
                    without editing source code.
                  </p>
                </div>
                <div>
                  <label className={labelClass}>Club name</label>
                  <input
                    className={inputClass}
                    value={content.footer.clubName}
                    onChange={(e) =>
                      update("footer", {
                        ...content.footer,
                        clubName: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Tagline</label>
                  <input
                    className={inputClass}
                    value={content.footer.tagline}
                    onChange={(e) =>
                      update("footer", {
                        ...content.footer,
                        tagline: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    className={inputClass}
                    rows={5}
                    value={content.footer.description}
                    onChange={(e) =>
                      update("footer", {
                        ...content.footer,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            )}
            {error && (
              <p className="mt-5 rounded-xl border border-white/40 bg-rose-600/60 p-3 text-sm text-white">
                {error}
              </p>
            )}
            {message && (
              <p className="mt-5 flex items-center gap-2 rounded-xl border border-white/40 bg-emerald-600/60 p-3 text-sm text-white">
                <Check size={16} />
                {message}
              </p>
            )}
            <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-white/30 pt-5">
              <button
                onClick={() => loadDashboard()}
                disabled={loading || saving}
                className="rounded-xl border border-white/50 px-4 py-3 text-sm text-white hover:bg-white/20 disabled:opacity-50"
              >
                Discard unsaved changes
              </button>
              <button
                onClick={saveAll}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 px-5 py-3 text-sm font-black text-white shadow-lg hover:brightness-110 disabled:opacity-50"
              >
                <Save size={16} />
                {saving ? "Saving…" : "Save & publish changes"}
              </button>
            </div>
          </section>
        </div>
        <p className="mt-6 text-center text-xs text-white">
          Admin changes are saved on the project server. Keep regular backups of
          your data folder and uploaded content.
        </p>
      </div>
    </main>
  );
}
