"use client";

import Link from "next/link";
import {
  designOrder,
  languages,
  lifecycleKey,
  modes,
  nextAnniversary,
  privacyDefault,
  privacyKey,
  startJourney,
  upcomingEvents,
  type Language,
  type Mode,
} from "@/lib/experience";
import { experienceDemo } from "@/lib/regions";
import { FamilyCards, useFamily } from "./family";
import { albumFiles } from "@/lib/media";
import { ArchiveButton, GuestPhotoForm, PhotoAlbum } from "./photo-collection";
import { Field } from "./builder-fields";
import { LocalVideo } from "./media";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Diamond,
  Heart,
  Mail,
  MapPin,
  Music,
  Shirt,
  Share2,
  Train,
  VolumeX,
} from "lucide-react";
import { getTheme, imagePath, type Theme } from "@/lib/themes";
import {
  dateLabel,
  timeLabel,
  coupleNames,
  firstName,
  id,
  guestStoreKey,
  wishStoreKey,
  mockGuests,
  mockWishes,
  type Guest,
  type Media,
  type Wedding,
  type WeddingEvent,
  type Wish,
} from "@/lib/wedding";
import { downloadFile, readLocal, saveLocal, useLocal } from "@/lib/local";
import { Countdown, Flourish, Modal, Photo, Reveal, SharePanel } from "./ui";

const emptyWishes: Wish[] = [];
const navLabels: Record<string, string> = {
  events: "Events",
  story: "Our story",
  travel: "Travel",
  rsvp: "RSVP",
  family: "Families",
  film: "Film",
  gallery: "Gallery",
  engagement: "Proposal",
  couple: "The couple",
  guestPhotos: "Photos",
  guestbook: "Wishes",
};
const defaultNav = ["events", "story", "travel", "rsvp"];
function mapsLink(venue: string) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(venue)
  );
}
function addCalendar(event: WeddingEvent) {
  const escaped = (value: string) =>
    value
      .replaceAll("\\", "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replaceAll(",", "\\,")
      .replaceAll(";", "\\;");
  const start = new Date(
    event.date + "T" + (event.time || "12:00") + ":00+05:30",
  );
  const stamp = (date: Date) =>
    date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const end = new Date(start.valueOf() + 2 * 3600000);
  downloadFile(
    event.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//WeddingWells//Wedding Invitation//EN",
      "BEGIN:VEVENT",
      "UID:" + event.id + "@wedora.local",
      "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(start),
      "DTEND:" + stamp(end),
      "SUMMARY:" + escaped(event.name),
      "LOCATION:" + escaped(event.venue),
      "DESCRIPTION:" + escaped(event.detail),
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n"),
    "text/calendar;charset=utf-8",
  );
}

function SectionHead({ label, title }: { label: string; title: string }) {
  return (
    <div className="invite-heading">
      <Flourish size={12} />
      <p className="eyebrow">{label}</p>
      <h2>{title}</h2>
    </div>
  );
}

function Gallery({
  photos,
  title = "Through our lens",
  layout = "theme",
}: {
  photos: Media[];
  title?: string;
  layout?: string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  if (!photos.length) return null;
  const current = selected === null ? null : photos[selected];
  return (
    <>
      <SectionHead label="The photo gallery" title={title} />
      <div className={"invite-gallery gallery-" + layout}>
        {photos.map((photo, index) => (
          <button
            type="button"
            className="gallery-item"
            key={photo.id}
            aria-label={"View " + photo.name}
            onClick={() => setSelected(index)}
          >
            <Photo src={photo.src} alt={photo.name} />
            <span className="gallery-caption">{photo.name}</span>
          </button>
        ))}
      </div>
      {current && (
        <Modal title={current.name} onClose={() => setSelected(null)}>
          <div className="lightbox-image">
            <Photo
              src={current.src}
              alt={current.name}
              sizes="85vw"
              style={{ objectFit: "contain" }}
            />
          </div>
          <div className="lightbox-nav">
            <button
              className="icon-btn"
              aria-label="Previous photo"
              onClick={() =>
                setSelected(
                  ((selected ?? 0) + photos.length - 1) % photos.length,
                )
              }
            >
              <ChevronLeft />
            </button>
            <span>
              {(selected ?? 0) + 1} of {photos.length}
            </span>
            <button
              className="icon-btn"
              aria-label="Next photo"
              onClick={() => setSelected(((selected ?? 0) + 1) % photos.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Timeline({ wedding, label }: { wedding: Wedding; label: string }) {
  const [active, setActive] = useState(0);
  const story = wedding.story[active] ?? wedding.story[0];
  if (!story) return null;
  if (wedding.theme === "wedding-editorial")
    return (
      <>
        <SectionHead label="The interview & essays" title={label} />
        <div className="editorial-articles">
          {wedding.story.map((chapter, index) => (
            <article key={chapter.id}>
              <span className="eyebrow">
                0{index + 1} / {chapter.date}
              </span>
              <h3>{chapter.title}</h3>
              <p>{chapter.text}</p>
            </article>
          ))}
        </div>
      </>
    );
  return (
    <>
      <SectionHead label={label} title="How we got here" />
      <div
        className="timeline-buttons"
        role="group"
        aria-label="Story chapters"
      >
        {wedding.story.map((chapter, index) => (
          <button
            key={chapter.id}
            type="button"
            aria-pressed={story.id === chapter.id}
            onClick={() => setActive(index)}
          >
            <span className="timeline-dot" />
            {chapter.date || "Chapter " + (index + 1)}
          </button>
        ))}
      </div>
      <AnimatePresence initial={false} mode="wait">
        <motion.article
          className="timeline-story"
          key={story.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <h3>{story.title}</h3>
          <p>{story.text}</p>
        </motion.article>
      </AnimatePresence>
    </>
  );
}

function EventSchedule({
  events,
  label = "The wedding itinerary",
  interactive = false,
}: {
  events: WeddingEvent[];
  label?: string;
  interactive?: boolean;
}) {
  const [day, setDay] = useState("");
  const days = Array.from(
    new Set(events.map((event) => event.date).filter(Boolean)),
  ).sort();
  const visible =
    interactive && days.includes(day)
      ? events.filter((event) => event.date === day)
      : events;
  return (
    <>
      <SectionHead label={label} title="Let’s celebrate" />
      {interactive && days.length > 1 && (
        <div
          className="timeline-buttons itinerary-days"
          role="group"
          aria-label="Itinerary day"
        >
          <button type="button" aria-pressed={!day} onClick={() => setDay("")}>
            All days
          </button>
          {days.map((date) => (
            <button
              type="button"
              aria-pressed={day === date}
              key={date}
              onClick={() => setDay(date)}
            >
              {dateLabel(date, false)}
            </button>
          ))}
        </div>
      )}
      {visible.length ? (
        <div className="invite-events">
          {visible.map((event, index) => (
            <article key={event.id}>
              <div className="event-number">0{index + 1}</div>
              <h3>{event.name || "Wedding event"}</h3>
              {event.detail && <p>{event.detail}</p>}
              <div className="event-details">
                {event.date && (
                  <span>
                    <Clock size={16} />
                    {dateLabel(event.date, false)}
                    {event.time ? " · " + timeLabel(event.time) : ""}
                  </span>
                )}
                {event.venue && (
                  <span>
                    <MapPin size={16} />
                    {event.venue}
                  </span>
                )}
                {event.dress && (
                  <span>
                    <Shirt size={16} />
                    {event.dress}
                  </span>
                )}
              </div>
              <div className="button-row">
                {event.venue && (
                  <a
                    className="invite-link"
                    href={mapsLink(event.venue)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Directions <ArrowRight size={14} />
                  </a>
                )}
                {event.date && (
                  <button
                    type="button"
                    className="invite-link"
                    onClick={() => addCalendar(event)}
                  >
                    <CalendarPlus size={15} /> Add to calendar
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="invite-empty">The schedule will be added soon.</p>
      )}
    </>
  );
}

function RSVP({
  wedding,
  slug,
  preview,
  guest,
  label,
}: {
  wedding: Wedding;
  slug: string;
  preview: boolean;
  guest?: Guest;
  label: string;
}) {
  const [attending, setAttending] = useState(
    guest?.status === "Declined" ? "Declined" : "Confirmed",
  );
  const [selected, setSelected] = useState<string[]>(
    guest?.status === "Confirmed"
      ? guest.events
      : wedding.events.map((event) => event.id),
  );
  const [status, setStatus] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const email = String(fields.get("email")).trim().toLowerCase();
    const name = String(fields.get("name")).trim();
    if (!name) {
      setStatus("Please enter your name.");
      return;
    }
    if (
      attending === "Confirmed" &&
      wedding.events.length &&
      !selected.some((eventId) =>
        wedding.events.some((event) => event.id === eventId),
      )
    ) {
      setStatus("Please choose at least one event.");
      return;
    }
    if (preview) {
      setStatus("This is how a guest’s response will be confirmed.");
      return;
    }
    const key = guestStoreKey(slug);
    const guests = readLocal<Guest[]>(key, []);
    const existing =
      guest ??
      guests.find((guest) => guest.email.toLowerCase() === email) ??
      (slug === "aarav-and-ananya"
        ? mockGuests.find((guest) => guest.email === email)
        : undefined);
    const party =
      attending === "Confirmed"
        ? Number(fields.get("party"))
        : (existing?.party ?? 1);
    const response: Guest = {
      ...existing,
      id: existing?.id ?? id(),
      name,
      email,
      status: attending === "Confirmed" ? "Confirmed" : "Declined",
      party,
      invited: existing?.invited ?? existing?.party ?? party,
      events:
        attending === "Confirmed"
          ? selected.filter((eventId) =>
              wedding.events.some((event) => event.id === eventId),
            )
          : [],
      meal: String(fields.get("meal") ?? ""),
      accommodation: String(fields.get("accommodation") ?? ""),
      travel: String(fields.get("travel") ?? ""),
      note: String(fields.get("note")).trim(),
    };
    if (
      saveLocal(key, [
        ...guests.filter(
          (row) => row.id !== response.id && row.email.toLowerCase() !== email,
        ),
        response,
      ])
    )
      setStatus("Thank you. Your RSVP was saved.");
    else setStatus("Your browser could not save the RSVP.");
  }
  return (
    <>
      <SectionHead label={label} title="Will you join us?" />
      <form className="invite-form" onSubmit={submit}>
        <div className="form-grid">
          <label className="field">
            Your name
            <input
              name="name"
              required
              maxLength={90}
              autoComplete="name"
              placeholder="Full name"
              defaultValue={guest?.name}
              readOnly={!!guest}
            />
          </label>
          <label className="field">
            Email address
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              defaultValue={guest?.email}
              readOnly={!!guest}
            />
          </label>
        </div>
        <div className="form-grid">
          <label className="field">
            Attendance
            <select
              value={attending}
              onChange={(e) => setAttending(e.target.value)}
            >
              <option value="Confirmed">Joyfully accepts</option>
              <option value="Declined">Regretfully declines</option>
            </select>
          </label>
          {attending === "Confirmed" && (
            <label className="field">
              Guests in your party
              <select
                name="party"
                defaultValue={
                  guest?.status === "Confirmed" ? guest.party : undefined
                }
              >
                {Array.from(
                  { length: guest?.invited ?? guest?.party ?? 6 },
                  (_, index) => index + 1,
                ).map((count) => (
                  <option key={count}>{count}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        {attending === "Confirmed" && wedding.events.length > 0 && (
          <fieldset className="event-options">
            <legend>Which events will you attend?</legend>
            {wedding.events.map((event) => (
              <label key={event.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(event.id)}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, event.id]
                        : selected.filter((value) => value !== event.id),
                    )
                  }
                />
                {event.name || "Wedding event"}
              </label>
            ))}
          </fieldset>
        )}
        {attending === "Confirmed" && (
          <div className="form-grid">
            <Field label="Meal preference">
              <select name="meal" defaultValue={guest?.meal}>
                <option value="">No preference</option>
                <option>Vegetarian</option>
                <option>Vegan</option>
                <option>Jain</option>
                <option>Non-vegetarian</option>
              </select>
            </Field>
            <Field label="Accommodation requirements">
              <input
                name="accommodation"
                defaultValue={guest?.accommodation}
                maxLength={120}
              />
            </Field>
            <Field label="Travel requirements">
              <input
                name="travel"
                defaultValue={guest?.travel}
                maxLength={120}
              />
            </Field>
          </div>
        )}
        <label className="field">
          A note for the couple <small>Optional</small>
          <textarea
            name="note"
            rows={2}
            maxLength={300}
            placeholder="Dietary needs or a little hello"
          />
        </label>
        <button className="invite-btn" type="submit">
          Send RSVP <ArrowRight size={17} />
        </button>
        <p className="form-status" role="status">
          {status}
        </p>
      </form>
    </>
  );
}

function Guestbook({
  slug,
  sample,
  preview,
}: {
  slug: string;
  sample: boolean;
  preview: boolean;
}) {
  const { value: wishes } = useLocal(wishStoreKey(slug), emptyWishes);
  const [status, setStatus] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name")).trim();
    const message = String(fields.get("message")).trim();
    if (!name || !message) {
      setStatus("Please enter your name and a message.");
      return;
    }
    if (preview) {
      setStatus("This is how a guest’s wish will be confirmed.");
      return;
    }
    if (
      saveLocal(wishStoreKey(slug), [
        { id: id(), name, message },
        ...readLocal(wishStoreKey(slug), emptyWishes),
      ])
    ) {
      form.reset();
      setStatus("Your wish was added to the guestbook.");
    } else setStatus("Your browser could not save the wish.");
  }
  return (
    <>
      <SectionHead label="The guestbook" title="Leave a little love" />
      <div className="invite-wishes">
        {[...wishes, ...(sample ? mockWishes : [])].map((wish) => (
          <blockquote key={wish.id}>
            <p>“{wish.message}”</p>
            <cite>{wish.name}</cite>
          </blockquote>
        ))}
      </div>
      <form className="invite-form" onSubmit={submit}>
        <label className="field">
          Your name
          <input name="name" required maxLength={90} autoComplete="name" />
        </label>
        <label className="field">
          Your wedding wish
          <textarea name="message" required maxLength={500} rows={3} />
        </label>
        <button className="invite-btn">
          Sign the guestbook <Heart size={16} />
        </button>
        <p className="form-status" role="status">
          {status}
        </p>
      </form>
    </>
  );
}

function scrollPreview(event: MouseEvent<HTMLAnchorElement>) {
  const scroller = event.currentTarget.closest<HTMLElement>(
    "[data-preview-scroller]",
  );
  const target = scroller?.querySelector<HTMLElement>(event.currentTarget.hash);
  if (!scroller || !target) return;
  event.preventDefault();
  const bounds = scroller.getBoundingClientRect();
  const scale = bounds.width / scroller.offsetWidth;
  const offset = (target.getBoundingClientRect().top - bounds.top) / scale;
  scroller.scrollTo({ top: scroller.scrollTop + offset - 60 });
}

function InviteHero({
  wedding,
  theme,
  sample,
  preview,
  intro,
  onEdit,
}: {
  wedding: Wedding;
  theme: Theme;
  sample: boolean;
  preview: boolean;
  intro: string;
  onEdit?: (key: string) => void;
}) {
  const selectedCover = wedding.media.find(
    (item) => item.id === wedding.design?.cover && item.type === "image",
  )?.src;
  const cover =
    selectedCover ?? wedding.media.find((item) => item.type === "image")?.src;
  const image =
    !cover ||
    (!selectedCover && sample && wedding.media[0]?.id === "celebration")
      ? imagePath(theme.image)
      : cover;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const position = useTransform(scrollYProgress, [0, 1], [0, 35]);
  const reduce = useReducedMotion();
  const entrance = wedding.design?.motion;
  const still = reduce || entrance === "none";
  const variant = {
    rise: { opacity: 0, y: 25 },
    slide: { opacity: 0, x: -25 },
    zoom: { opacity: 0, scale: 0.93 },
    turn: { opacity: 0, rotate: -3 },
  }[
    entrance && entrance !== "theme" && entrance !== "none"
      ? entrance
      : theme.entrance
  ];
  const Title = preview ? "h2" : "h1";
  return (
    <div className="invite-hero" ref={ref}>
      <motion.div
        className="invite-cover"
        initial={still ? false : variant}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
        transition={{ duration: 0.7 }}
      >
        <motion.div
          className="invite-cover-photo"
          style={{ y: still || preview ? 0 : position }}
        >
          <Photo src={image} alt="" sizes="(max-width: 700px) 100vw, 60vw" />
          {onEdit && (
            <button
              className="edit-cover-target"
              onClick={() => onEdit("cover")}
              type="button"
            >
              Replace cover photograph
            </button>
          )}
        </motion.div>
      </motion.div>
      <motion.div
        className="invite-hero-content"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.14 }}
      >
        <Flourish size={17} />
        <p className="eyebrow">{intro}</p>
        <Title className="invite-title">
          {onEdit ? (
            <button
              type="button"
              aria-label="Edit couple names"
              onClick={() => onEdit("couple")}
            >
              {coupleNames(wedding)}
            </button>
          ) : (
            <>
              <span>{firstName(wedding.groom.name, "Aarav")}</span>
              <i>&amp;</i>
              <span>{firstName(wedding.bride.name, "Ananya")}</span>
            </>
          )}
        </Title>
        <p className="invite-hero-date">
          {wedding.date ? dateLabel(wedding.date) : "Your wedding date"}
          {wedding.city ? " · " + wedding.city : ""}
        </p>
        {wedding.visible.events && (
          <a
            href="#events"
            onClick={preview ? scrollPreview : undefined}
            className="invite-hero-arrow"
            aria-label="See the wedding events"
          >
            <ArrowDown size={19} />
          </a>
        )}
      </motion.div>
    </div>
  );
}

function Opening({
  names,
  theme,
  onOpen,
}: {
  names: string;
  theme: Theme;
  onOpen: () => void;
}) {
  return (
    <motion.div
      className="opening"
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45 }}
    >
      <div className="opening-inner">
        <Flourish size={16} />
        <p className="eyebrow">{theme.heading}</p>
        <h1>{names}</h1>
        <p>With love, you’re invited.</p>
        <button className="envelope-control" onClick={onOpen}>
          <span className="envelope-button" aria-hidden="true">
            <i className="envelope-paper" />
            <i className="envelope-fold" />
            <i className="wax-seal">
              <Heart size={27} strokeWidth={1.2} />
            </i>
          </span>
          <span className="opening-label">
            Open invitation <ArrowRight size={16} />
          </span>
        </button>
      </div>
    </motion.div>
  );
}

const fonts = {
  theme: "",
  serif: "var(--instrument)",
  modern: "var(--sans)",
  classic: "var(--baskerville)",
};
export function Invitation({
  wedding: original,
  slug = "preview",
  modeOverride,
  guest,
  onEdit,
  hideBrand = false,
  studioBrand,
  sharePath,
  sample = false,
  preview = false,
  test = false,
  back,
}: {
  wedding: Wedding;
  slug?: string;
  sharePath?: string;
  modeOverride?: Mode;
  hideBrand?: boolean;
  studioBrand?: { studio: string; logo: string; email: string; phone: string };
  guest?: Guest;
  onEdit?: (key: string) => void;
  sample?: boolean;
  preview?: boolean;
  test?: boolean;
  back?: string;
}) {
  const { value: journey } = useLocal(lifecycleKey(slug), startJourney);
  const { value: privacy } = useLocal(privacyKey(slug), privacyDefault);
  const family = useFamily(
    slug,
    sample && original.bride.name === "Ananya Mehta",
  );
  const mode = modeOverride ?? (preview || test ? "invitation" : journey.mode);
  const phase = modes[mode];
  const [choice, setChoice] = useState<Language>();
  const [large, setLarge] = useState<boolean>();
  const [simple, setSimple] = useState<boolean>();
  const available = original.design?.languages?.length
    ? original.design.languages
    : (["en"] as Language[]);
  const language =
    choice && available.includes(choice)
      ? choice
      : (original.design?.primary ?? available[0]);
  const words = languages[language] ?? languages.en;
  const translation = original.design?.translations?.[language];
  const wedding = {
    ...original,
    events: original.events
      .filter((event) => !guest?.access || guest.access.includes(event.id))
      .map((event) => ({
        ...event,
        name: translation?.events?.[event.id] || event.name,
      })),
  };
  const theme = getTheme(wedding.theme);
  const names = coupleNames(wedding);
  const [opened, setOpened] = useState(false);
  const [share, setShare] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicStatus, setMusicStatus] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const images = wedding.media.filter((item) => item.type === "image");
  const film = wedding.media.find((item) => item.type === "video");
  const usesStockPhotos =
    sample ||
    wedding.media.some(
      (item) => item.id === "celebration" || item.id === "demo-film",
    );
  const event =
    wedding.events.find((item) => item.name.toLowerCase() === "wedding") ??
    wedding.events[0];
  const order = designOrder(wedding);
  const permitted = (section: string) =>
    mode === "invitation" || (phase.sections as string[]).includes(section);
  const isSimple = simple ?? privacy.simplified;
  const isLarge = large ?? privacy.largeText;
  const envelope =
    !opened &&
    wedding.visible.envelope &&
    !preview &&
    !isSimple &&
    mode === "invitation";
  const galleryLayout =
    wedding.design?.layout && wedding.design.layout !== "theme"
      ? wedding.design.layout
      : (theme.gallery ?? "grid");
  const galleryPhotos = images.map((photo) => ({
    ...photo,
    name: wedding.design?.captions?.[photo.id] || photo.name,
  }));
  const dayPlan = upcomingEvents(wedding.events, wedding.date);
  const welcome =
    mode === "invitation"
      ? language === "en"
        ? "Come celebrate with us"
        : words.welcome
      : phase.heading;
  const note =
    mode === "engagement"
      ? journey.announcement || wedding.message
      : mode === "anniversary"
        ? journey.anniversary || wedding.message
        : mode === "wedding"
          ? journey.update
          : mode === "invitation"
            ? translation?.message ||
              (language === "en" ? wedding.message : words.note)
            : "Thank you for being part of our celebration.";
  const shownNav =
    mode === "invitation" ? (theme.nav ?? defaultNav) : phase.sections;
  const style = {
    "--invite-bg": wedding.design?.background || theme.bg,
    "--invite-ink": theme.ink,
    "--invite-accent": wedding.accent || theme.accent,
    "--invite-shade": theme.shade,
    "--invite-font": fonts[wedding.font] || theme.font,
  } as React.CSSProperties;
  useEffect(() => {
    setPlaying(false);
  }, [wedding.music]);
  async function toggleMusic() {
    if (!audio.current) return;
    if (playing) {
      audio.current.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.current.play();
      setPlaying(true);
      setMusicStatus("");
    } catch {
      setMusicStatus("Music could not be played.");
    }
  }
  const content: Partial<Record<string, ReactNode>> = {
    couple: (
      <>
        <SectionHead label="The couple" title="A little about us" />
        <div className="couple-grid">
          {(
            [
              ["Bride", wedding.bride, "bride"],
              ["Groom", wedding.groom, "groom"],
            ] as const
          ).map(([role, person, photo]) => (
            <article key={role}>
              {usesStockPhotos && (
                <div className="couple-photo">
                  <Photo alt="" src={imagePath(photo)} sizes="300px" />
                </div>
              )}
              <span className="eyebrow">{role}</span>
              <h3>{person.name || role}</h3>
              {person.bio && <p>{person.bio}</p>}
            </article>
          ))}
        </div>
        {usesStockPhotos && (
          <p className="illustrative-media">
            Stock photography illustrates this wedding design.
          </p>
        )}
      </>
    ),
    family: (
      <>
        <SectionHead label="With their blessings" title="Meet the families" />
        <div className="family-grid">
          <p>{wedding.bride.family || "The bride’s family"}</p>
          <Diamond size={18} />
          <p>{wedding.groom.family || "The groom’s family"}</p>
        </div>
        <FamilyCards rows={family.filter((row) => row.status === "approved")} />
      </>
    ),
    story: (wedding.story.length > 0 ||
      (mode === "anniversary" && !!journey.anniversaryMilestone)) && (
      <Timeline
        wedding={
          mode === "anniversary" && journey.anniversaryMilestone
            ? {
                ...wedding,
                story: [
                  ...wedding.story,
                  {
                    id: "anniversary-milestone",
                    title: "A new memory",
                    date: "This year",
                    text: journey.anniversaryMilestone,
                  },
                ],
              }
            : wedding
        }
        label={words.story}
      />
    ),
    gallery:
      mode === "memory" && privacy.album === "private" ? (
        <p>This wedding album is private in the local demonstration.</p>
      ) : mode === "anniversary" && journey.anniversaryMedia?.length ? (
        <Gallery
          photos={journey.anniversaryMedia}
          layout={galleryLayout}
          title="Anniversary photographs"
        />
      ) : (
        images.length > 0 && (
          <Gallery photos={galleryPhotos} layout={galleryLayout} />
        )
      ),
    film: film && (
      <>
        <SectionHead
          label="The pre-wedding film"
          title="A little film about us"
        />
        <figure className="invite-film">
          <LocalVideo
            controls
            preload="none"
            playsInline
            aria-label={film.name}
            poster={images[0]?.src}
            src={film.src}
            onPlay={() => {
              audio.current?.pause();
              setPlaying(false);
            }}
          />
          <figcaption>{film.name}</figcaption>
        </figure>
        {wedding.media
          .filter((item) => item.type === "video" && item.id !== film.id)
          .map((clip) => (
            <figure className="invite-film" key={clip.id}>
              <LocalVideo
                controls
                preload="none"
                playsInline
                src={clip.src}
                aria-label={clip.name}
                onPlay={() => {
                  audio.current?.pause();
                  setPlaying(false);
                }}
              />
              <figcaption>{clip.name}</figcaption>
            </figure>
          ))}
      </>
    ),
    engagement:
      mode === "engagement" && journey.proposal ? (
        <>
          <SectionHead label="The proposal" title="How it happened" />
          <p className="invite-proposal">{journey.proposal}</p>
          {images.length > 0 && (
            <Gallery
              photos={galleryPhotos.slice(0, 3)}
              layout="polaroid"
              title="Engagement photographs"
            />
          )}
        </>
      ) : usesStockPhotos ? (
        <>
          <SectionHead label="Engagement memories" title="When we said yes" />
          <div className="engagement-layout">
            <div>
              <Photo
                src={imagePath("engagement")}
                alt="Couple embracing outdoors"
              />
            </div>
            <p>
              One quiet morning, one question, and a moment we’ve replayed a
              hundred times since.
            </p>
          </div>
        </>
      ) : (
        images.length > 0 && (
          <Gallery photos={images.slice(0, 2)} title="Engagement memories" />
        )
      ),
    events: (
      <EventSchedule
        label={words.events}
        interactive={theme.motif === "postmark"}
        events={
          mode === "wedding" && dayPlan.day.length
            ? dayPlan.day
            : wedding.events
        }
      />
    ),
    travel: (
      <>
        <SectionHead
          label="Plan your visit"
          title="Getting here & staying close"
        />
        <div className="travel-grid">
          <article>
            <Train size={24} />
            <h3>Getting here</h3>
            <p>
              {wedding.travel ||
                wedding.city ||
                "Travel details will be shared soon."}
            </p>
            {wedding.city && (
              <a
                className="invite-link"
                href={mapsLink(wedding.city)}
                target="_blank"
                rel="noreferrer"
              >
                Explore the area <ArrowRight size={16} />
              </a>
            )}
          </article>
          <article>
            <MapPin size={24} />
            <h3>Where to stay</h3>
            <p>
              {wedding.stay || "Accommodation details will be shared soon."}
            </p>
          </article>
        </div>
      </>
    ),
    rsvp: (
      <RSVP
        wedding={wedding}
        slug={slug}
        guest={guest}
        label={words.rsvp}
        preview={preview || test}
      />
    ),
    guestbook: (
      <Guestbook slug={slug} sample={sample} preview={preview || test} />
    ),
    guestPhotos:
      mode === "memory" ? (
        <>
          <SectionHead label="From your guests" title="The shared album" />
          <PhotoAlbum
            wedding={wedding}
            slug={slug}
            allowedEvents={guest?.access}
          />
          {privacy.downloads && privacy.album === "public" && (
            <ArchiveButton
              label="Download wedding memories"
              files={albumFiles(names, wedding.media)}
            />
          )}
        </>
      ) : (
        <>
          <SectionHead
            label="From your camera roll"
            title="Share wedding photos"
          />
          {sharePath && (
            <Link
              className="invite-link"
              href={
                "/invite/" +
                slug +
                "/photos" +
                (guest
                  ? "?guest=" + encodeURIComponent(guest.token ?? guest.id)
                  : "")
              }
            >
              Open the photo collection & QR <ArrowRight size={16} />
            </Link>
          )}
          <GuestPhotoForm
            wedding={wedding}
            slug={slug}
            test={preview || test}
          />
        </>
      ),
    contact: (
      <>
        <SectionHead label="Keep in touch" title="See you at the wedding" />
        <div className="invite-contact">
          {wedding.contact && (
            <a className="invite-link" href={"mailto:" + wedding.contact}>
              <Mail size={17} />
              {wedding.contact}
            </a>
          )}
          {sharePath && (
            <button className="invite-link" onClick={() => setShare(true)}>
              <Share2 size={17} /> Share invitation &amp; QR
            </button>
          )}
          {event?.date && (
            <button className="invite-link" onClick={() => addCalendar(event)}>
              <CalendarPlus size={17} /> Add wedding to calendar
            </button>
          )}
        </div>
      </>
    ),
    thanks: (
      <>
        <SectionHead
          label="With all our love"
          title={theme.motif === "film" ? "End credits" : "Thank you"}
        />
        <p>Having you with us is the part we’re looking forward to most.</p>
        <div className="thank-names">{names}</div>
        {wedding.hashtag && <p className="eyebrow">{wedding.hashtag}</p>}
      </>
    ),
  };
  for (const block of wedding.design?.blocks ?? [])
    content[block.id] = (
      <div className="invite-extra">
        <SectionHead
          label={block.kind === "credit" ? "With thanks" : "A note from us"}
          title={block.title}
        />
        {block.kind === "quote" ? (
          <blockquote>“{block.text}”</blockquote>
        ) : (
          <p>{block.text}</p>
        )}
      </div>
    );
  const showSection = (section: string) =>
    // Leave attendance requests out of the initial invitation.
    section !== "rsvp" &&
    permitted(section) &&
    ((wedding.visible as Record<string, boolean>)[section] ?? true) &&
    !!content[section] &&
    (!isSimple ||
      [
        "events",
        "story",
        "rsvp",
        "contact",
        "gallery",
        "family",
        "travel",
      ].includes(section));
  return (
    <div
      lang={language}
      className={
        "invitation invite-" +
        theme.motif +
        (preview ? " invite-preview" : "") +
        (isLarge ? " invite-large" : "") +
        (isSimple ? " invite-simple" : "") +
        (wedding.design?.motion === "none" ? " invite-still" : "") +
        (wedding.design?.monochrome === false ? " invite-colour-photo" : "")
      }
      style={style}
    >
      <AnimatePresence mode="wait" initial={false}>
        {envelope ? (
          <Opening
            key="envelope"
            names={names}
            theme={theme}
            onOpen={() => setOpened(true)}
          />
        ) : (
          <motion.div
            key="invitation"
            className="invite-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onAnimationComplete={() => {
              if (!preview && window.location.hash)
                document
                  .getElementById(window.location.hash.slice(1))
                  ?.scrollIntoView();
            }}
          >
            <div className="invite-nav">
              <div>
                {back && (
                  <Link href={back} aria-label="Back to the theme details">
                    <ArrowLeft size={17} />
                  </Link>
                )}
                <span>
                  {firstName(wedding.groom.name, "Aarav")[0]} &amp;{" "}
                  {firstName(wedding.bride.name, "Ananya")[0]}
                </span>
              </div>
              <nav aria-label="Invitation sections">
                {shownNav
                  .filter(showSection)
                  .slice(0, 4)
                  .map((key) => (
                    <a
                      href={"#" + key}
                      onClick={preview ? scrollPreview : undefined}
                      key={key}
                    >
                      {key === "events" && language !== "en"
                        ? words.events
                        : key === "story"
                          ? words.story
                          : key === "rsvp"
                            ? words.rsvp
                            : (navLabels[key] ?? key)}
                    </a>
                  ))}
              </nav>
              <div>
                {sharePath && (
                  <button
                    className="icon-btn"
                    aria-label="Share invitation"
                    onClick={() => setShare(true)}
                  >
                    <Share2 size={18} />
                  </button>
                )}
                {!isSimple && wedding.music === "nocturne" && (
                  <>
                    <audio
                      ref={audio}
                      src="/assets/nocturne.mp3"
                      loop
                      preload="none"
                    />
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label={
                        playing
                          ? "Pause background music"
                          : "Play background music"
                      }
                      title={playing ? "Pause music" : "Play music"}
                      aria-pressed={playing}
                      onClick={toggleMusic}
                    >
                      {playing ? <VolumeX size={18} /> : <Music size={18} />}
                    </button>
                    <span className="sr-only" role="status">
                      {musicStatus}
                    </span>
                  </>
                )}
              </div>
            </div>
            {!preview && !test && (
              <div className="guest-controls">
                {available.length > 1 && (
                  <label>
                    <span className="sr-only">Invitation language</span>
                    <select
                      aria-label="Invitation language"
                      value={language}
                      onChange={(e) => setChoice(e.target.value as Language)}
                    >
                      {available.map((item) => (
                        <option key={item} value={item}>
                          {languages[item].name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  aria-pressed={isLarge}
                  onClick={() => setLarge(!isLarge)}
                >
                  Large text
                </button>
                <button
                  aria-pressed={isSimple}
                  onClick={() => setSimple(!isSimple)}
                >
                  Simple view
                </button>
              </div>
            )}
            <InviteHero
              wedding={{
                ...wedding,
                visible: { ...wedding.visible, events: showSection("events") },
              }}
              theme={theme}
              sample={usesStockPhotos}
              preview={preview}
              intro={language === "en" ? theme.intro : words.intro}
              onEdit={onEdit}
            />
            <section className="invite-section invite-letter">
              <div className="invite-section-inner">
                <SectionHead label={theme.heading} title={welcome} />
                {guest && (
                  <p className="guest-greeting">
                    {guest.greeting || "Dear " + guest.name}
                  </p>
                )}
                {onEdit ? (
                  <button
                    type="button"
                    className="editable-message"
                    onClick={() => onEdit("message")}
                  >
                    {note || "Add a personal invitation message"}
                  </button>
                ) : (
                  note && <p>{note}</p>
                )}
                {wedding.visible.countdown &&
                  wedding.date &&
                  ["engagement", "invitation", "anniversary"].includes(
                    mode,
                  ) && (
                    <Countdown
                      date={
                        mode === "anniversary"
                          ? nextAnniversary(wedding.date)
                          : wedding.date
                      }
                    />
                  )}
                {mode === "engagement" && event?.date && (
                  <button
                    className="invite-link"
                    onClick={() => addCalendar(event)}
                  >
                    <CalendarPlus size={16} /> Save the date
                  </button>
                )}
                {mode === "wedding" && (
                  <div className="day-status">
                    <p>
                      {dayPlan.current
                        ? "Now · " + dayPlan.current.name
                        : "The live schedule will appear on the wedding day."}
                    </p>
                    {dayPlan.next && (
                      <p>
                        Next · {dayPlan.next.name} ·{" "}
                        {timeLabel(dayPlan.next.time)}
                      </p>
                    )}
                    {/^https?:\/\//.test(journey.stream) ? (
                      <a
                        className="invite-link"
                        href={journey.stream}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Open wedding live stream
                      </a>
                    ) : (
                      <p>
                        The live stream link will appear here when it’s
                        available.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
            {order.filter(showSection).map((key) => (
              <section
                className={"invite-section invite-section-" + key}
                key={key}
                id={key}
              >
                {onEdit && (
                  <button
                    className="section-edit-target"
                    type="button"
                    onClick={() => onEdit(key)}
                  >
                    Edit this section
                  </button>
                )}
                {preview || isSimple || wedding.design?.motion === "none" ? (
                  <div className="invite-section-inner">{content[key]}</div>
                ) : (
                  <Reveal className="invite-section-inner">
                    {content[key]}
                  </Reveal>
                )}
              </section>
            ))}
            {studioBrand && (
              <div className="invite-brand invite-studio-credit">
                {studioBrand.logo && (
                  <div className="studio-logo">
                    <Photo
                      src={studioBrand.logo}
                      alt={studioBrand.studio + " logo"}
                      style={{ objectFit: "contain" }}
                    />
                  </div>
                )}
                <strong>{studioBrand.studio}</strong>
                {studioBrand.email && (
                  <a href={"mailto:" + studioBrand.email}>
                    {studioBrand.email}
                  </a>
                )}
                {studioBrand.phone && <span>{studioBrand.phone}</span>}
              </div>
            )}
            {!hideBrand && !studioBrand && wedding.plan !== "royal" && (
              <div className="invite-brand">
                <Link href="/">Made with WeddingWells</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {share && sharePath && (
        <Modal title="Share the invitation" onClose={() => setShare(false)}>
          <SharePanel path={sharePath} title={names} />
        </Modal>
      )}
    </div>
  );
}

export function SampleInvitation({
  theme,
  back,
}: {
  theme: string;
  back?: string;
}) {
  const route = back ? "/demo/" + theme : "/invite/aarav-and-ananya";
  return (
    <Invitation
      wedding={experienceDemo(theme)}
      sample
      slug={back && theme !== "royal-indian" ? theme : "aarav-and-ananya"}
      sharePath={route}
      back={back}
    />
  );
}
