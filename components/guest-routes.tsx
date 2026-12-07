"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, QrCode } from "lucide-react";
import { experienceDemo } from "@/lib/regions";
import { themes } from "@/lib/themes";
import {
  demoWedding,
  emptyGuests,
  emptyPhotos,
  guestStoreKey,
  mockGuests,
  photoStoreKey,
  publicationKey,
  type Publication,
  type Wedding,
} from "@/lib/wedding";
import {
  noClients,
  partnerClientKey,
  partnerDefaults,
  partnerProfileKey,
} from "@/lib/partners";
import {
  modeKeys,
  privacyDefault,
  privacyKey,
  type Mode,
} from "@/lib/experience";
import { guestPath } from "@/lib/guests";
import { readLocal, saveLocal, useLocal } from "@/lib/local";
import { Invitation } from "./invitation";
import { ContributionForm } from "./family";
import { GuestPhotoForm, PhotoAlbum, PhotoDiscovery } from "./photo-collection";
import { Brand, Kicker, Modal, SharePanel } from "./ui";

function useWeddingLocation(slug: string, token?: string) {
  const { value: publication, ready } = useLocal<Publication | null>(
    publicationKey,
    null,
  );
  const { value: clients, ready: clientsReady } = useLocal(
    partnerClientKey,
    noClients,
  );
  const { value: guests, ready: guestReady } = useLocal(
    guestStoreKey(slug),
    emptyGuests,
  );
  const matched = clients.find(
    (client) => client.slug === slug && client.published,
  );
  const builtIn = themes.some((theme) => theme.id === slug);
  const sample = slug === "aarav-and-ananya" || builtIn;
  const wedding =
    publication?.slug === slug
      ? publication.wedding
      : (matched?.published ??
        (slug === "aarav-and-ananya"
          ? demoWedding
          : builtIn
            ? experienceDemo(slug)
            : undefined));
  const guest = token
    ? (guests.find((row) => row.token === token || row.id === token) ??
      (slug === "aarav-and-ananya"
        ? mockGuests.find((row) => row.id === token)
        : undefined))
    : undefined;
  return {
    wedding,
    guest,
    sample,
    fromPartner: !!matched,
    ready: ready && clientsReady && guestReady,
  };
}

function InviteUnavailable({
  ready,
  personal = false,
}: {
  ready: boolean;
  personal?: boolean;
}) {
  return (
    <div className="route-message">
      <Brand />
      {ready ? (
        <>
          <h1>
            {personal
              ? "Personal invitation unavailable"
              : "Wedding experience unavailable"}
          </h1>
          <p>
            Local demo links open in the browser where the invitation was saved.
          </p>
          <Link className="btn primary" href="/invite/aarav-and-ananya">
            Open the sample invitation <ArrowRight size={16} />
          </Link>
        </>
      ) : (
        <p role="status">Opening the wedding experience…</p>
      )}
    </div>
  );
}

export function GuestInvitationRoute({
  slug,
  mode,
  token,
}: {
  slug: string;
  mode?: string;
  token?: string;
}) {
  const { wedding, guest, sample, fromPartner, ready } = useWeddingLocation(
    slug,
    token,
  );
  const { value: studio } = useLocal(partnerProfileKey, partnerDefaults);
  const viewed = useRef("");
  useEffect(() => {
    if (!guest || !token || !ready || viewed.current === slug + token) return;
    viewed.current = slug + token;
    const key = guestStoreKey(slug);
    const guests = readLocal(key, emptyGuests);
    saveLocal(key, [
      ...guests.filter((row) => row.id !== guest.id),
      { ...guest, opens: (guest.opens ?? 0) + 1 },
    ]);
  }, [guest, ready, slug, token]);
  if (!ready && (!wedding || token)) return <InviteUnavailable ready={false} />;
  if (!wedding || (token && !guest))
    return <InviteUnavailable ready personal={!!token} />;
  const previewMode = modeKeys.includes(mode as Mode)
    ? (mode as Mode)
    : undefined;
  return (
    <Invitation
      key={slug + (token ?? "")}
      wedding={wedding}
      slug={slug}
      guest={guest}
      studioBrand={fromPartner && studio.whiteLabel ? studio : undefined}
      sample={sample}
      sharePath={guest ? guestPath(slug, guest) : "/invite/" + slug}
      modeOverride={previewMode}
      test={!!previewMode}
    />
  );
}

export function GuestContributionRoute({
  slug,
  kind,
  token,
}: {
  slug: string;
  kind: "family" | "photos";
  token?: string;
}) {
  const { wedding, guest, sample, ready } = useWeddingLocation(slug, token);
  const { value: photos } = useLocal(photoStoreKey(slug), emptyPhotos);
  const { value: privacy } = useLocal(privacyKey(slug), privacyDefault);
  const [share, setShare] = useState(false);
  if (!ready && (!wedding || token)) return <InviteUnavailable ready={false} />;
  if (!wedding || (token && !guest))
    return <InviteUnavailable ready personal={!!token} />;
  const filteredWedding: Wedding = {
    ...wedding,
    events: wedding.events.filter(
      (event) => !guest?.access || guest.access.includes(event.id),
    ),
  };
  const approved = photos.filter(
    (photo) =>
      (!photo.approval || photo.approval === "approved") &&
      (!guest?.access || !photo.event || guest.access.includes(photo.event)),
  );
  const discoveryPhotos =
    approved.length || !sample
      ? approved
      : wedding.media
          .filter((photo) => photo.type === "image")
          .slice(0, 4)
          .map((photo) => ({
            id: photo.id,
            name: "Illustrative wedding",
            src: photo.src,
          }));
  const url = guest ? guestPath(slug, guest) : "/invite/" + slug;
  const photoPath =
    "/invite/" +
    slug +
    "/photos" +
    (token ? "?guest=" + encodeURIComponent(token) : "");
  return (
    <main id="main" className="section workflow-page">
      <div className="wrap workflow-wrap form-stack">
        <Link href={url} className="text-link">
          <ArrowLeft size={17} /> Back to the wedding
        </Link>
        <div className="section-head">
          <Kicker>
            {kind === "family"
              ? "A family story"
              : "The wedding photo collection"}
          </Kicker>
          <h1>
            {kind === "family"
              ? "Leave something to keep."
              : "Share what you captured."}
          </h1>
          <p>
            {kind === "family"
              ? "Send a story, a blessing, a photograph or a voice invitation for the couple to review."
              : "Add photos from the celebration. The couple can approve each image for their collection."}
          </p>
          {kind === "photos" && (
            <button className="btn outline" onClick={() => setShare(true)}>
              <QrCode size={17} /> Open upload QR
            </button>
          )}
        </div>
        <section className="form-panel">
          {kind === "family" ? (
            <ContributionForm slug={slug} />
          ) : (
            <GuestPhotoForm slug={slug} wedding={filteredWedding} />
          )}
        </section>
        {kind === "photos" && privacy.album === "public" && (
          <>
            <section className="form-panel">
              <h2>Approved guest photographs</h2>
              <PhotoAlbum
                wedding={filteredWedding}
                slug={slug}
                allowedEvents={guest?.access}
              />
            </section>
            <PhotoDiscovery photos={discoveryPhotos} />
          </>
        )}
        {share && (
          <Modal title="Photo upload QR" onClose={() => setShare(false)}>
            <SharePanel
              path={photoPath}
              title="Share your wedding photographs"
            />
          </Modal>
        )}
      </div>
    </main>
  );
}
