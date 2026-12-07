"use client";

import { useState, type MouseEvent } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Share2,
} from "lucide-react";
import { Guestbook } from "@/components/guestbook";
import { Countdown, Modal, Photo, SharePanel } from "@/components/ui";
import { isPilotDate, type PilotWedding } from "@/lib/pilot";
import { dateLabel, timeLabel } from "@/lib/wedding";

export function PilotInvitation({
  wedding,
  preview = false,
}: {
  wedding: PilotWedding;
  preview?: boolean;
}) {
  const [share, setShare] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const cover = wedding.photos[0];
  const photo = selected === null ? undefined : wedding.photos[selected];
  const firstName = wedding.firstName.trim() || "First name";
  const secondName = wedding.secondName.trim() || "Second name";
  const names = firstName + " & " + secondName;
  const hasDate = isPilotDate(wedding.date);
  const Title = preview ? "h2" : "h1";

  function jumpToEvents(event: MouseEvent<HTMLAnchorElement>) {
    if (!preview) return;
    const scroller = event.currentTarget.closest<HTMLElement>(
      "[data-preview-scroller]",
    );
    const target = scroller?.querySelector<HTMLElement>("#pilot-ceremonies");
    if (!scroller || !target) return;
    event.preventDefault();
    const rect = scroller.getBoundingClientRect();
    const scale = rect.width / scroller.offsetWidth;
    const top =
      (target.getBoundingClientRect().top - rect.top) / scale +
      scroller.scrollTop;
    scroller.scrollTo({ top });
  }

  return (
    <div className="pilot-invitation">
      <div className="pilot-masthead">
        <span>
          {firstName.charAt(0)} <i>&amp;</i> {secondName.charAt(0)}
        </span>
        <span className="pilot-label">
          {wedding.sample ? "Sample invitation" : "Wedding invitation"}
        </span>
        {!preview && (
          <button
            className="pilot-share-trigger"
            type="button"
            onClick={() => setShare(true)}
          >
            <Share2 size={17} /> Share <span>invitation</span>
          </button>
        )}
      </div>
      <header className={"pilot-hero" + (cover ? "" : " pilot-hero-text")}>
        <div className="pilot-cover" aria-hidden="true">
          {cover && (
            <Photo
              src={cover.src}
              alt=""
              priority={!preview}
              sizes="(max-width: 600px) 92vw, 48vw"
            />
          )}
        </div>
        <div className="pilot-hero-copy">
          <p className="pilot-label">Together with our families</p>
          <Title className="pilot-title">
            <span>{firstName}</span>
            <i>&amp;</i>
            <span>{secondName}</span>
          </Title>
          {(hasDate || wedding.city) && (
            <p className="pilot-date-line">
              {[hasDate ? dateLabel(wedding.date) : "", wedding.city]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          {wedding.events.length > 0 && (
            <a
              className="pilot-text-link"
              href="#pilot-ceremonies"
              onClick={jumpToEvents}
            >
              See the celebrations <ArrowDown size={16} />
            </a>
          )}
        </div>
      </header>
      <section className="pilot-section pilot-welcome" aria-label="Welcome">
        <p className="pilot-label">The invitation</p>
        <h2>We’d love to celebrate with you.</h2>
        {wedding.message && <p className="pilot-message">{wedding.message}</p>}
        {hasDate && <Countdown date={wedding.date} />}
      </section>
      {wedding.events.length > 0 && (
        <section className="pilot-section pilot-schedule" id="pilot-ceremonies">
          <p className="pilot-label">Save the dates</p>
          <h2>When and where</h2>
          <div className="pilot-event-grid">
            {wedding.events.map((event) => (
              <article className="pilot-event" key={event.id}>
                <h3>{event.name || "New ceremony"}</h3>
                {event.detail && (
                  <p className="pilot-event-note">{event.detail}</p>
                )}
                {isPilotDate(event.date) && (
                  <p className="pilot-event-detail">
                    <CalendarDays size={17} /> {dateLabel(event.date)}
                    {event.time ? " · " + timeLabel(event.time) + " IST" : ""}
                  </p>
                )}
                {event.venue && (
                  <p className="pilot-event-detail">
                    <MapPin size={17} /> {event.venue}
                  </p>
                )}
                {event.dress && <p>Dress code · {event.dress}</p>}
                {event.venue && !wedding.sample && (
                  <a
                    className="pilot-text-link"
                    href={
                      "https://www.google.com/maps/dir/?api=1&destination=" +
                      encodeURIComponent(event.venue)
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    Directions <ArrowUpRight size={16} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
      {!!wedding.photos.length && (
        <section className="pilot-section" aria-label="Photograph gallery">
          <p className="pilot-label">
            {wedding.sample
              ? "Illustrative photographs"
              : "A few favourite moments"}
          </p>
          <h2>Through our lens</h2>
          <div className="pilot-gallery">
            {wedding.photos.map((item, index) => (
              <button
                key={item.id}
                className="pilot-gallery-photo"
                aria-label={"View " + item.name}
                type="button"
                onClick={() => setSelected(index)}
              >
                <Photo
                  src={item.src}
                  alt={item.name}
                  sizes="(max-width: 600px) 45vw, 28vw"
                />
              </button>
            ))}
          </div>
        </section>
      )}
      {wedding.sample && (
        <section
          className="pilot-section pilot-guestbook"
          aria-labelledby="pilot-guestbook-title"
        >
          <Guestbook slug="first-wedding-pilot-sample" sample preview={preview}>
            <p className="pilot-label">The guestbook</p>
            <h2 id="pilot-guestbook-title">Leave a little love</h2>
            <p className="pilot-guestbook-note">
              {preview
                ? "Guests can leave a wedding wish here."
                : "Try leaving a wedding wish. Demo wishes are saved in this browser."}
            </p>
          </Guestbook>
        </section>
      )}
      <footer className="pilot-guest-footer">
        <span>{names}</span>
        <p>See you at the wedding.</p>
      </footer>
      {share && (
        <Modal title="Share the invitation" onClose={() => setShare(false)}>
          <SharePanel path="/" title={names + " invite you to their wedding"} />
        </Modal>
      )}
      {photo && (
        <Modal title={photo.name} onClose={() => setSelected(null)}>
          <div className="pilot-lightbox">
            <Photo
              alt={photo.name}
              src={photo.src}
              style={{ objectFit: "contain" }}
              sizes="90vw"
            />
          </div>
          <div className="pilot-photo-navigation">
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous photo"
              onClick={() =>
                setSelected(
                  ((selected ?? 0) + wedding.photos.length - 1) %
                    wedding.photos.length,
                )
              }
            >
              <ChevronLeft size={20} />
            </button>
            <span>
              {(selected ?? 0) + 1} of {wedding.photos.length}
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Next photo"
              onClick={() =>
                setSelected(((selected ?? 0) + 1) % wedding.photos.length)
              }
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
