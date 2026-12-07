"use client";
import { privacyDefault, privacyKey } from "@/lib/experience";
import { albumFiles } from "@/lib/media";
import { ArchiveButton } from "./photo-collection";
import { LocalVideo } from "./media";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useLocal } from "@/lib/local";
import {
  coupleNames,
  demoWedding,
  emptyPhotos,
  emptyWishes,
  mockWishes,
  photoStoreKey,
  publicationKey,
  wishStoreKey,
  type Publication,
} from "@/lib/wedding";
import { Flourish, Kicker, Modal, Photo } from "./ui";

export function Memories() {
  const { value: publication } = useLocal<Publication | null>(
    publicationKey,
    null,
  );
  const slug = publication?.slug ?? "aarav-and-ananya";
  const wedding = publication?.wedding ?? demoWedding;
  const { value: guestPhotos } = useLocal(photoStoreKey(slug), emptyPhotos);
  const { value: wishes } = useLocal(wishStoreKey(slug), emptyWishes);
  const { value: privacy } = useLocal(privacyKey(slug), privacyDefault);
  const [index, setIndex] = useState<number | null>(null);
  const photos =
    privacy.album === "private"
      ? []
      : [
          ...wedding.media.filter((item) => item.type === "image"),
          ...guestPhotos
            .filter((item) => !item.approval || item.approval === "approved")
            .map((item) => ({ ...item, name: "Shared by " + item.name })),
        ];
  const current = index === null ? null : photos[index];
  const messages = [...wishes, ...(!publication ? mockWishes : [])];
  return (
    <>
      <section className="memory-hero">
        <div>
          <Photo alt="" src="/assets/venue.webp" priority sizes="100vw" />
        </div>
        <section>
          <Flourish size={17} />
          <Kicker>
            {publication ? "Wedding memories" : "Illustrative wedding album"}
          </Kicker>
          <h1>{coupleNames(wedding)}</h1>
          <p>The memories we’ll keep</p>
        </section>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <Kicker>The memory album</Kicker>
            <h2>Scenes from the celebration.</h2>
          </div>
          {photos.length ? (
            <div className="memory-grid">
              {photos.map((photo, item) => (
                <button
                  className="gallery-item"
                  type="button"
                  key={photo.id}
                  onClick={() => setIndex(item)}
                  aria-label={photo.name}
                >
                  <Photo src={photo.src} alt={photo.name} />
                </button>
              ))}
            </div>
          ) : (
            <p className="form-empty">
              {privacy.album === "private"
                ? "The photo album is visible to the couple in this demo."
                : "Photos added by you and your guests will appear here."}
            </p>
          )}
        </div>
      </section>
      {privacy.album === "public" &&
        wedding.media.some((item) => item.type === "video") && (
          <section className="section">
            <div className="wrap">
              <div className="section-head">
                <Kicker>The wedding film</Kicker>
                <h2>Back to the celebration.</h2>
              </div>
              {wedding.media
                .filter((item) => item.type === "video")
                .map((item) => (
                  <figure className="invite-film" key={item.id}>
                    <LocalVideo
                      controls
                      preload="none"
                      playsInline
                      src={item.src}
                      aria-label={item.name}
                    />
                    <figcaption>{item.name}</figcaption>
                  </figure>
                ))}
            </div>
          </section>
        )}
      {privacy.downloads && privacy.album === "public" && (
        <div className="wrap">
          <ArchiveButton
            files={albumFiles(coupleNames(wedding), [
              ...photos,
              ...wedding.media.filter((item) => item.type === "video"),
            ])}
          />
        </div>
      )}
      <section className="section testimonial-section">
        <div className="wrap">
          <div className="section-head centered">
            <Heart size={24} />
            <h2>Words we’ll remember.</h2>
          </div>
          {messages.length ? (
            <div className="quote-grid">
              {messages.map((wish) => (
                <figure key={wish.id}>
                  <blockquote>“{wish.message}”</blockquote>
                  <figcaption>{wish.name}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="form-empty">
              Wedding wishes will appear here when guests sign the guestbook.
            </p>
          )}
        </div>
      </section>
      {current && (
        <Modal title={current.name} onClose={() => setIndex(null)}>
          <div className="lightbox-image">
            <Photo
              src={current.src}
              alt={current.name}
              style={{ objectFit: "contain" }}
              sizes="85vw"
            />
          </div>
          <div className="lightbox-nav">
            <button
              className="icon-btn"
              aria-label="Previous photo"
              onClick={() =>
                setIndex(((index ?? 0) + photos.length - 1) % photos.length)
              }
            >
              <ChevronLeft />
            </button>
            <span>
              {(index ?? 0) + 1} of {photos.length}
            </span>
            <button
              className="icon-btn"
              aria-label="Next photo"
              onClick={() => setIndex(((index ?? 0) + 1) % photos.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
