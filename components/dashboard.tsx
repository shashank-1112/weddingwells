"use client";

import Link from "next/link";
import {
  Archive,
  Contact,
  HeartHandshake,
  Settings,
  Shield,
  WandSparkles,
} from "lucide-react";
import { InvitationManager } from "./guest-invitations";
import { PhotoAlbum } from "./photo-collection";
import { FamilyManager } from "./family";
import {
  AccountSettings,
  JourneyManager,
  JourneyOverview,
  PrivacySettings,
} from "./journey";
import { LocalVideo } from "./media";
import { useState, type FormEvent } from "react";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  CircleDollarSign,
  Eye,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  Palette,
  PencilLine,
  QrCode,
  Search,
  Users,
  Video,
} from "lucide-react";
import { currency, getPlan, plans } from "@/lib/plans";
import {
  coupleNames,
  dateLabel,
  demoWedding,
  draftKey,
  emptyGuests,
  emptyPhotos,
  emptyWishes,
  guestStoreKey,
  id,
  mockGuests,
  mockWishes,
  photoStoreKey,
  publicationKey,
  timeLabel,
  wishStoreKey,
  type Guest,
  type Publication,
  type Wedding,
} from "@/lib/wedding";
import { downloadFile, readLocal, saveLocal, useLocal } from "@/lib/local";
import { Brand, Countdown, Kicker, Modal, Photo, SharePanel } from "./ui";

const tabs = [
  { id: "overview", label: "Wedding overview", icon: LayoutGrid },
  { id: "events", label: "Wedding events", icon: CalendarDays },
  { id: "media", label: "Photo & video gallery", icon: ImageIcon },
  { id: "rsvps", label: "RSVP management", icon: Check },
  { id: "guests", label: "Guest list", icon: Users },
  { id: "wishes", label: "Wedding wishes", icon: Heart },
  { id: "photos", label: "Guest photos", icon: Camera },
  { id: "analytics", label: "Website analytics", icon: Activity },
  { id: "package", label: "Package & hosting", icon: CircleDollarSign },
  { id: "memories", label: "Memory album", icon: ImageIcon },
  { id: "journey", label: "Wedding journey", icon: Archive },
  { id: "invitations", label: "Personal invitations", icon: Contact },
  { id: "family", label: "Family contributions", icon: HeartHandshake },
  { id: "privacy", label: "Privacy & access", icon: Shield },
  { id: "account", label: "Account settings", icon: Settings },
];

const metrics = (guests: Guest[]) => [
  [
    "Total invited",
    guests.reduce((sum, guest) => sum + (guest.invited ?? guest.party), 0),
  ],
  ...(["Confirmed", "Declined", "Awaiting"] as const).map(
    (status) =>
      [
        status,
        guests
          .filter((guest) => guest.status === status)
          .reduce(
            (sum, guest) =>
              sum +
              (status === "Confirmed"
                ? guest.party
                : (guest.invited ?? guest.party)),
            0,
          ),
      ] as const,
  ),
];

function GuestManagement({
  guests,
  wedding,
  slug,
  rsvp,
}: {
  guests: Guest[];
  wedding: Wedding;
  slug: string;
  rsvp: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All responses");
  const [eventFilter, setEventFilter] = useState("");
  const [adding, setAdding] = useState(false);
  const [status, setStatus] = useState("");
  const filtered = guests.filter(
    (guest) =>
      (filter === "All responses" || guest.status === filter) &&
      (!eventFilter || guest.events.includes(eventFilter)) &&
      (guest.name + " " + guest.email)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function addGuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const email = String(form.get("email")).trim().toLowerCase();
    if (!name) {
      setStatus("Please enter the guest’s name.");
      return;
    }
    if (guests.some((guest) => guest.email.toLowerCase() === email)) {
      setStatus("That email is already on your guest list.");
      return;
    }
    const guest: Guest = {
      id: id(),
      name,
      email,
      party: Number(form.get("party")),
      status: "Awaiting",
      events: [],
    };
    if (
      !saveLocal(guestStoreKey(slug), [
        ...readLocal(guestStoreKey(slug), emptyGuests),
        guest,
      ])
    ) {
      setStatus("Browser storage is full.");
      return;
    }
    setStatus("Guest added to your list.");
    setAdding(false);
  }
  function exportCsv() {
    const csvCell = (cell: string | number) => {
      const text = String(cell);
      return (
        '"' +
        (/^[\t\r\n ]*[=+@-]/.test(text) ? "'" : "") +
        text.replaceAll('"', '""') +
        '"'
      );
    };
    const rows = [
      ["Name", "Email", "Status", "Party size", "Events", "Note"],
      ...filtered.map((guest) => [
        guest.name,
        guest.email,
        guest.status,
        guest.party,
        wedding.events
          .filter((event) => guest.events.includes(event.id))
          .map((event) => event.name)
          .join("; "),
        guest.note ?? "",
        guest.meal ?? "",
        guest.accommodation ?? "",
        guest.travel ?? "",
      ]),
    ];
    downloadFile(
      "wedora-guests.csv",
      rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
    setStatus("Guest list exported.");
  }
  return (
    <>
      {rsvp && (
        <>
          <div className="stats-grid">
            {metrics(guests).map(([label, count]) => (
              <article key={label}>
                <span>{label}</span>
                <strong>{count}</strong>
              </article>
            ))}
          </div>
          <div className="dash-panel">
            <h2>Event-wise attendance</h2>
            {wedding.events.length ? (
              <div className="event-stat-grid">
                {wedding.events.map((event) => (
                  <button
                    type="button"
                    key={event.id}
                    aria-pressed={eventFilter === event.id}
                    onClick={() =>
                      setEventFilter(eventFilter === event.id ? "" : event.id)
                    }
                  >
                    <span>{event.name}</span>
                    <strong>
                      {guests
                        .filter(
                          (guest) =>
                            guest.status === "Confirmed" &&
                            guest.events.includes(event.id),
                        )
                        .reduce((sum, guest) => sum + guest.party, 0)}
                    </strong>
                  </button>
                ))}
              </div>
            ) : (
              <p>Add a ceremony to see its attendance breakdown.</p>
            )}
          </div>
        </>
      )}
      <div className="dash-panel">
        <div className="dash-panel-head">
          <div>
            <h2>{rsvp ? "Guest responses" : "Your invitees"}</h2>
            <p>
              {filtered.length}{" "}
              {filtered.length === 1 ? "guest record" : "guest records"}
            </p>
          </div>
          <div className="button-row">
            <button
              className="btn outline"
              type="button"
              onClick={exportCsv}
              disabled={!filtered.length}
            >
              Export CSV
            </button>
            <button
              className="btn primary"
              type="button"
              onClick={() => {
                setStatus("");
                setAdding(true);
              }}
            >
              Add guest
            </button>
          </div>
        </div>
        <div className="dash-filters">
          <label>
            <Search size={18} />
            <input
              type="search"
              aria-label="Search guests"
              placeholder="Search guests"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            aria-label="Filter by response"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["All responses", "Confirmed", "Declined", "Awaiting"].map(
              (value) => (
                <option key={value}>{value}</option>
              ),
            )}
          </select>
          {eventFilter && (
            <button
              className="btn outline"
              type="button"
              onClick={() => setEventFilter("")}
            >
              Clear event filter
            </button>
          )}
        </div>
        {filtered.length ? (
          <div className="table-scroll">
            <table className="data-table guest-table">
              <thead>
                <tr>
                  <th scope="col">Guest</th>
                  <th scope="col">Response</th>
                  <th scope="col">Party</th>
                  <th scope="col">Events</th>
                  <th scope="col">Guest needs</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((guest) => (
                  <tr key={guest.id}>
                    <th scope="row">
                      {guest.name}
                      <small>{guest.email}</small>
                    </th>
                    <td>
                      <span
                        className={"guest-status " + guest.status.toLowerCase()}
                      >
                        {guest.status}
                      </span>
                    </td>
                    <td>{guest.party}</td>
                    <td>
                      {wedding.events
                        .filter((event) => guest.events.includes(event.id))
                        .map((event) => event.name)
                        .join(", ") || "—"}
                    </td>
                    <td>
                      {[
                        guest.meal,
                        guest.accommodation,
                        guest.travel,
                        guest.note,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="form-empty">
            No guest records match these filters.
          </div>
        )}
        <p className="form-status" role="status">
          {adding ? "" : status}
        </p>
      </div>
      {adding && (
        <Modal title="Add a guest" onClose={() => setAdding(false)}>
          <form className="form-stack" onSubmit={addGuest}>
            <label className="field">
              Guest name
              <input name="name" required maxLength={90} />
            </label>
            <label className="field">
              Email address
              <input name="email" type="email" required />
            </label>
            <label className="field">
              Party size
              <select name="party">
                {[1, 2, 3, 4, 5, 6].map((count) => (
                  <option key={count}>{count}</option>
                ))}
              </select>
            </label>
            <button className="btn primary">
              Save guest <ArrowRight size={17} />
            </button>
            <p className="form-status" role="status">
              {status}
            </p>
          </form>
        </Modal>
      )}
    </>
  );
}

export function Dashboard({ selected }: { selected?: string }) {
  const tab = tabs.find((item) => item.id === selected) ?? tabs[0];
  const [sharing, setSharing] = useState(false);
  const { value: draft } = useLocal<Wedding | null>(draftKey, null);
  const { value: publication } = useLocal<Publication | null>(
    publicationKey,
    null,
  );
  const sample = !publication && !draft?.bride.name && !draft?.groom.name;
  const wedding =
    publication?.wedding ?? (sample ? demoWedding : (draft ?? demoWedding));
  const slug = publication?.slug ?? "aarav-and-ananya";
  const path = "/invite/" + slug;
  const useSampleGuests = sample || !publication;
  const { value: localGuests } = useLocal(guestStoreKey(slug), emptyGuests);
  const { value: wishes } = useLocal(wishStoreKey(slug), emptyWishes);
  const guests = [
    ...localGuests,
    ...(useSampleGuests
      ? mockGuests.filter(
          (guest) =>
            !localGuests.some(
              (saved) =>
                saved.email.toLowerCase() === guest.email.toLowerCase(),
            ),
        )
      : []),
  ];
  const plan = getPlan(wedding.plan);
  const expiry = publication
    ? new Date(publication.date)
    : new Date("2026-12-05T00:00:00Z");
  const months = plan.months;
  expiry.setUTCMonth(
    expiry.getUTCMonth() +
      months +
      (publication?.extras.includes("hosting") ? 12 : 0),
  );
  const media = wedding.media.filter((item) => item.type === "image");
  const film = wedding.media.find((item) => item.type === "video");
  const names = coupleNames(wedding);
  const editPath = (step?: string) =>
    "/builder" +
    (step
      ? "?step=" + step + (sample ? "&sample=1" : "")
      : sample
        ? "?sample=1"
        : "");
  return (
    <>
      <header className="studio-header">
        <div className="wrap">
          <Brand />
          <span className="dashboard-header-label">Couple dashboard</span>
          <Link href="/editor" className="btn outline">
            <PencilLine size={17} /> <span>Edit website</span>
          </Link>
        </div>
      </header>
      <main className="dash-page" id="main">
        <div className="wrap dash-layout">
          <aside className="dash-sidebar">
            <Kicker>Wedding workspace</Kicker>
            <nav aria-label="Dashboard sections">
              {tabs.map(({ id, label, icon: Icon }) => (
                <Link
                  href={
                    id === "overview" ? "/dashboard" : "/dashboard?tab=" + id
                  }
                  aria-current={id === tab.id ? "page" : undefined}
                  key={id}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  {id === tab.id && <ChevronRight size={15} />}
                </Link>
              ))}
            </nav>
          </aside>
          <div className="dash-main">
            <div className="dash-head">
              <div>
                <Kicker>{sample ? "Sample wedding" : names}</Kicker>
                <h1>{tab.label}</h1>
              </div>
              {tab.id === "overview" && (
                <button
                  className="btn outline"
                  onClick={() => setSharing(true)}
                >
                  <Link2 size={17} />{" "}
                  {publication ? "Share wedding link" : "Share sample link"}
                </button>
              )}
            </div>
            {tab.id === "overview" && (
              <>
                <section className="dash-cover">
                  <div className="dash-cover-photo">
                    <Photo src="/assets/cinematic.webp" alt="" sizes="70vw" />
                  </div>
                  <div>
                    <span className="dash-badge">
                      {publication
                        ? "Published locally"
                        : sample
                          ? "Sample invitation"
                          : "Draft in progress"}
                    </span>
                    <h2>{names}</h2>
                    <p>
                      {wedding.date
                        ? dateLabel(wedding.date)
                        : "Wedding date pending"}
                      {wedding.city ? " · " + wedding.city : ""}
                    </p>
                    <Countdown date={wedding.date} />
                  </div>
                </section>
                <JourneyOverview slug={slug} />
                <div className="dash-actions">
                  <Link href="/story-director">
                    <WandSparkles size={21} />
                    <strong>AI Story Director</strong>
                    <ArrowRight size={17} />
                  </Link>
                  <Link href="/editor">
                    <PencilLine size={21} />
                    <strong>Visual website editor</strong>
                    <ArrowRight size={17} />
                  </Link>
                  <Link href={editPath()}>
                    <PencilLine size={21} />
                    <strong>Edit wedding website</strong>
                    <ArrowRight size={17} />
                  </Link>
                  <Link href={editPath("theme")}>
                    <Palette size={21} />
                    <strong>Change theme</strong>
                    <ArrowRight size={17} />
                  </Link>
                  <Link href={publication || sample ? path : "/preview"}>
                    <Eye size={21} />
                    <strong>Preview website</strong>
                    <ArrowRight size={17} />
                  </Link>
                  <button onClick={() => setSharing(true)}>
                    <QrCode size={21} />
                    <strong>Download QR code</strong>
                    <ArrowRight size={17} />
                  </button>
                </div>
                <div className="dash-panel dash-panel-head">
                  <div>
                    <h2>Guest attendance</h2>
                    <p>See responses and who’s joining each event.</p>
                  </div>
                  <Link href="/dashboard?tab=rsvps" className="text-link">
                    View RSVPs <ArrowRight size={16} />
                  </Link>
                </div>
                <div className="stats-grid">
                  {metrics(guests).map(([label, count]) => (
                    <article key={label}>
                      <span>{label}</span>
                      <strong>{count}</strong>
                    </article>
                  ))}
                </div>
              </>
            )}
            {tab.id === "events" && (
              <section className="dash-panel">
                <div className="dash-panel-head">
                  <div>
                    <h2>Your schedule</h2>
                    <p>{wedding.events.length} ceremonies</p>
                  </div>
                  <Link className="btn primary" href={editPath("ceremonies")}>
                    Manage wedding events <ArrowRight size={17} />
                  </Link>
                </div>
                {wedding.events.map((event) => (
                  <article className="dash-list-row" key={event.id}>
                    <CalendarDays size={21} />
                    <div>
                      <h3>{event.name}</h3>
                      <p>
                        {dateLabel(event.date, false)} · {timeLabel(event.time)}{" "}
                        · {event.venue}
                      </p>
                    </div>
                  </article>
                ))}
                {!wedding.events.length && (
                  <p className="form-empty">
                    Add your first ceremony in the builder.
                  </p>
                )}
              </section>
            )}
            {tab.id === "media" && (
              <section className="dash-panel">
                <div className="dash-panel-head">
                  <div>
                    <h2>Invitation media</h2>
                    <p>
                      {media.length} photos and {film ? 1 : 0} videos
                    </p>
                  </div>
                  <Link className="btn primary" href={editPath("media")}>
                    Manage gallery <ArrowRight size={17} />
                  </Link>
                </div>
                <div className="dash-photo-grid">
                  {media.map((item) => (
                    <div key={item.id}>
                      <Photo src={item.src} alt={item.name} />
                    </div>
                  ))}
                </div>
                {film && (
                  <div className="dash-film">
                    <h3>
                      <Video size={19} /> {film.name}
                    </h3>
                    <LocalVideo
                      controls
                      preload="none"
                      src={film.src}
                      poster={media[0]?.src}
                      playsInline
                    />
                  </div>
                )}
                {!media.length && !film && (
                  <p className="form-empty">
                    Upload photos or a video in the builder.
                  </p>
                )}
              </section>
            )}
            {(tab.id === "rsvps" || tab.id === "guests") && (
              <GuestManagement
                key={tab.id}
                guests={guests}
                wedding={wedding}
                rsvp={tab.id === "rsvps"}
                slug={slug}
              />
            )}
            {tab.id === "wishes" && (
              <section className="dash-panel">
                <div className="dash-panel-head">
                  <div>
                    <h2>Messages from guests</h2>
                    <p>Wishes left in your invitation guestbook.</p>
                  </div>
                  <Heart size={25} />
                </div>
                {[...wishes, ...(useSampleGuests ? mockWishes : [])].map(
                  (wish) => (
                    <blockquote className="dash-wish" key={wish.id}>
                      <p>“{wish.message}”</p>
                      <cite>{wish.name}</cite>
                    </blockquote>
                  ),
                )}
                {!wishes.length && !useSampleGuests && (
                  <p className="form-empty">
                    Guestbook messages will appear here.
                  </p>
                )}
              </section>
            )}
            {tab.id === "photos" && (
              <section className="dash-panel">
                <PhotoAlbum wedding={wedding} slug={slug} path={path} manage />
              </section>
            )}
            {tab.id === "invitations" && (
              <InvitationManager
                slug={slug}
                wedding={wedding}
                guests={guests}
              />
            )}
            {tab.id === "journey" && <JourneyManager slug={slug} path={path} />}
            {tab.id === "family" && <FamilyManager slug={slug} path={path} />}
            {tab.id === "privacy" && (
              <PrivacySettings slug={slug} wedding={wedding} />
            )}
            {tab.id === "account" && <AccountSettings />}
            {tab.id === "analytics" && (
              <section className="dash-panel">
                <div className="dash-panel-head">
                  <div>
                    <h2>Invitation traffic</h2>
                    <p>Illustrative analytics for a seven-day period.</p>
                  </div>
                  <Activity size={24} />
                </div>
                <div className="stats-grid">
                  {[
                    ["Visits", 612],
                    ["Unique guests", 438],
                    ["Mobile visits", "84%"],
                    ["Shares", 67],
                  ].map(([label, value]) => (
                    <article key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </article>
                  ))}
                </div>
                <div
                  className="analytics-bars"
                  role="img"
                  aria-label="Illustrative visits from Monday to Sunday: 38, 56, 72, 60, 95, 126, and 165"
                >
                  <div>
                    {[38, 56, 72, 60, 95, 126, 165].map((value, index) => (
                      <div key={value}>
                        <span>{value}</span>
                        <i style={{ height: (value / 165) * 100 + "%" }} />
                        <small>
                          {
                            ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][
                              index
                            ]
                          }
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
            {tab.id === "package" && (
              <section className="dash-panel">
                <div className="dash-panel-head">
                  <div>
                    <h2>{plan.name}</h2>
                    <p>
                      {currency(plan.price)} · {plan.hosting} hosting
                    </p>
                  </div>
                  <span className="badge">
                    {publication ? "Active demo package" : "Example package"}
                  </span>
                </div>
                <p>
                  Hosting expiry{" "}
                  {plan.id === "bespoke"
                    ? "by agreement"
                    : dateLabel(expiry.toISOString().slice(0, 10))}
                </p>
                <ul className="package-includes">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <Check size={17} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="button-row">
                  {plans
                    .filter(
                      (item) =>
                        item.id === "bespoke" || item.price > plan.price,
                    )
                    .map((item) => (
                      <Link
                        key={item.id}
                        className="btn outline"
                        href={
                          item.id === "bespoke"
                            ? "/contact?topic=Bespoke"
                            : publication
                              ? "/checkout?upgrade=1&plan=" + item.id
                              : "/builder?plan=" + item.id
                        }
                      >
                        Upgrade to {item.name} <ArrowRight size={17} />
                      </Link>
                    ))}
                </div>
              </section>
            )}
            {tab.id === "memories" && (
              <section className="dash-panel">
                <div className="dash-panel-head">
                  <div>
                    <h2>Post-wedding memories</h2>
                    <p>
                      Revisit the celebration through your photos and guest
                      wishes.
                    </p>
                  </div>
                  <Link className="btn primary" href="/memories">
                    Open memory album <ArrowRight size={17} />
                  </Link>
                </div>
                <div className="dash-photo-grid">
                  {media.slice(0, 3).map((item) => (
                    <div key={item.id}>
                      <Photo src={item.src} alt={item.name} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
      {sharing && (
        <Modal
          title={
            publication ? "Share your wedding" : "Share the sample wedding"
          }
          onClose={() => setSharing(false)}
        >
          <SharePanel
            path={path}
            title={publication ? names : "Aarav & Ananya"}
          />
        </Modal>
      )}
    </>
  );
}
