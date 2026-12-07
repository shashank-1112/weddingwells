"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Download,
  ExternalLink,
  Heart,
  Settings,
  Trash2,
  Users,
} from "lucide-react";
import {
  lifecycleKey,
  modeKeys,
  modes,
  privacyDefault,
  privacyKey,
  startJourney,
  type Journey,
} from "@/lib/experience";
import {
  draftKey,
  guestStoreKey,
  photoStoreKey,
  publicationKey,
  wishStoreKey,
  id,
  type Media,
  type Wedding,
} from "@/lib/wedding";
import { familyKey } from "@/lib/contributions";
import { downloadFile, readLocal, saveLocal, useLocal } from "@/lib/local";
import { deleteMediaScope, mediaUsage, saveMedia } from "@/lib/media";
import { Area, TextField } from "./builder-fields";
import { Modal, Photo } from "./ui";
import { PhotoDrop } from "./photo-collection";

export function JourneyManager({ slug, path }: { slug: string; path: string }) {
  const { value: journey } = useLocal(lifecycleKey(slug), startJourney);
  const [details, setDetails] = useState<Journey>(startJourney);
  const [status, setStatus] = useState("");
  useEffect(() => setDetails(journey), [journey]);
  const patch = (data: Partial<Journey>) =>
    setDetails((prev) => ({ ...prev, ...data }));
  async function uploadAnniversary(files: File[]) {
    try {
      const photos = await Promise.all(
        files
          .filter((file) => file.type.startsWith("image/"))
          .map(async (file): Promise<Media> => ({
            id: id(),
            type: "image",
            name: file.name,
            src: (await saveMedia(file, slug)).src,
          })),
      );
      setDetails((current) => ({
        ...current,
        anniversaryMedia: [...(current.anniversaryMedia ?? []), ...photos],
      }));
      setStatus(
        photos.length
          ? "Anniversary photographs added. Save the journey to update the website."
          : "Choose a photograph.",
      );
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not save the photos.",
      );
    }
  }
  function save(next: Journey, message: string) {
    setStatus(
      saveLocal(lifecycleKey(slug), next)
        ? message
        : "The wedding journey could not be saved.",
    );
  }
  return (
    <section className="dash-panel form-stack">
      <div className="dash-panel-head">
        <div>
          <h2>Wedding journey</h2>
          <p>The same wedding address follows you through each stage.</p>
        </div>
        <Link className="btn outline" href={path}>
          Open guest website <ExternalLink size={16} />
        </Link>
      </div>
      <div className="journey-modes">
        {modeKeys.map((key, index) => (
          <article
            className={
              "workflow-card" + (journey.mode === key ? " current-mode" : "")
            }
            key={key}
          >
            <span className="eyebrow">
              0{index + 1}
              {journey.mode === key ? " · Live mode" : ""}
            </span>
            <h3>{modes[key].name}</h3>
            <p>{modes[key].note}</p>
            <div className="button-row">
              <Link className="text-link" href={path + "?mode=" + key}>
                Preview <ArrowRight size={15} />
              </Link>
              <button
                className="btn outline"
                disabled={journey.mode === key}
                onClick={() =>
                  save(
                    { ...details, mode: key },
                    modes[key].name +
                      " mode is now active at your existing link.",
                  )
                }
              >
                Activate {modes[key].name}
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="form-grid">
        <Area
          label="Engagement announcement"
          value={details.announcement}
          onChange={(announcement) => patch({ announcement })}
        />
        <Area
          label="Proposal story"
          value={details.proposal}
          onChange={(proposal) => patch({ proposal })}
        />
        <Area
          label="Wedding-day update"
          value={details.update}
          onChange={(update) => patch({ update })}
        />
        <TextField
          label="Wedding live stream URL"
          type="url"
          value={details.stream}
          onChange={(stream) => patch({ stream })}
        />
        <Area
          label="Anniversary message"
          value={details.anniversary}
          onChange={(anniversary) => patch({ anniversary })}
        />
        <Area
          label="New anniversary memory"
          value={details.anniversaryMilestone ?? ""}
          onChange={(anniversaryMilestone) => patch({ anniversaryMilestone })}
        />
      </div>
      <PhotoDrop
        label="Add anniversary photographs"
        onFiles={(files) => void uploadAnniversary(files)}
      />
      {!!details.anniversaryMedia?.length && (
        <div className="album-grid">
          {details.anniversaryMedia.map((photo) => (
            <div className="workflow-card" key={photo.id}>
              <div className="album-picture">
                <Photo src={photo.src} alt={photo.name} />
              </div>
              <button
                className="text-link"
                onClick={() =>
                  patch({
                    anniversaryMedia: details.anniversaryMedia?.filter(
                      (item) => item.id !== photo.id,
                    ),
                  })
                }
              >
                Remove photo
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        className="btn primary"
        onClick={() => {
          if (details.stream && !/^https?:\/\//.test(details.stream)) {
            setStatus(
              "Use a web address beginning with https:// for the stream.",
            );
            return;
          }
          save(details, "Wedding journey details saved.");
        }}
      >
        Save journey details
      </button>
      <p className="form-status" role="status">
        {status}
      </p>
    </section>
  );
}
export function JourneyOverview({ slug }: { slug: string }) {
  const { value: journey } = useLocal(lifecycleKey(slug), startJourney);
  return (
    <div className="dashboard-journey dash-panel">
      <div>
        <p className="eyebrow">Current lifecycle mode</p>
        <h2>{modes[journey.mode].name}</h2>
        <p>{modes[journey.mode].note}</p>
      </div>
      <Link className="btn outline" href="/dashboard?tab=journey">
        <CalendarDays size={16} /> Manage journey
      </Link>
    </div>
  );
}
const profileDefault = { name: "", email: "" };
export function AccountSettings() {
  const { value: profile } = useLocal("wedora:profile", profileDefault);
  const [status, setStatus] = useState("");
  return (
    <section className="dash-panel form-stack">
      <h2>Account settings</h2>
      <p>Manage the display details for your local demo profile.</p>
      <form
        key={profile.email + profile.name}
        className="form-stack"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setStatus(
            saveLocal("wedora:profile", {
              name: String(data.get("name")).trim(),
              email: String(data.get("email")).trim(),
            })
              ? "Profile saved."
              : "Profile could not be saved.",
          );
        }}
      >
        <label className="field">
          Display name
          <input
            name="name"
            defaultValue={profile.name}
            required
            maxLength={90}
          />
        </label>
        <label className="field">
          Email address
          <input
            name="email"
            defaultValue={profile.email}
            type="email"
            required
          />
        </label>
        <button className="btn primary">
          <Settings size={16} /> Save profile
        </button>
      </form>
      <p className="form-status" role="status">
        {status}
      </p>
    </section>
  );
}
export function PrivacySettings({
  slug,
  wedding,
}: {
  slug: string;
  wedding: Wedding;
}) {
  const { value: privacy } = useLocal(privacyKey(slug), privacyDefault);
  const [confirm, setConfirm] = useState(false);
  const [status, setStatus] = useState("");
  const [usage, setUsage] = useState(0);
  useEffect(() => {
    void mediaUsage()
      .then(setUsage)
      .catch(() => {});
  }, []);
  const keys = [
    privacyKey(slug),
    lifecycleKey(slug),
    guestStoreKey(slug),
    wishStoreKey(slug),
    photoStoreKey(slug),
    familyKey(slug),
  ];
  function exportData() {
    const local = Object.fromEntries(
      keys.map((key) => [key, readLocal(key, null)]),
    );
    downloadFile(
      "weddingwells-wedding-data.json",
      JSON.stringify({ wedding, local }, null, 2),
      "application/json",
    );
    setStatus(
      "Wedding data exported. Album files can be downloaded from the photo collection.",
    );
  }
  async function erase() {
    try {
      await deleteMediaScope(slug);
      await deleteMediaScope("studio");
      [...keys, draftKey, publicationKey, "wedora:builder-step"].forEach(
        (key) => saveLocal(key, null),
      );
      setConfirm(false);
      setUsage(await mediaUsage());
      setStatus("Local wedding data deleted.");
    } catch {
      setStatus("Deletion could not finish. Try again.");
    }
  }
  return (
    <section className="dash-panel form-stack">
      <h2>Privacy & access</h2>
      <p className="workflow-note">
        These settings demonstrate how the guest experience behaves in this
        browser. They do not provide security or authentication.
      </p>
      <div className="form-grid">
        <label className="field">
          Guest album visibility
          <select
            value={privacy.album}
            onChange={(e) =>
              saveLocal(privacyKey(slug), {
                ...privacy,
                album: e.target.value as typeof privacy.album,
              })
            }
          >
            <option value="public">Visible to guests</option>
            <option value="private">Couple preview only</option>
          </select>
        </label>
        {(
          [
            ["downloads", "Allow guest album downloads", Download],
            ["uploads", "Accept guest photo submissions", Camera],
            ["simplified", "Default to simplified guest view", Users],
            ["largeText", "Default to large guest text", Heart],
          ] as const
        ).map(([key, label, Icon]) => (
          <label className="check-option" key={key}>
            <input
              type="checkbox"
              checked={privacy[key]}
              onChange={(e) =>
                saveLocal(privacyKey(slug), {
                  ...privacy,
                  [key]: e.target.checked,
                })
              }
            />
            <span>
              <Icon size={16} /> {label}
            </span>
          </label>
        ))}
      </div>
      <p>
        {(usage / 1024 / 1024).toFixed(2)} MB of uploaded media on this browser.
      </p>
      <div className="button-row">
        <button className="btn outline" onClick={exportData}>
          <Download size={16} /> Export wedding data
        </button>
        <button className="btn outline" onClick={() => setConfirm(true)}>
          <Trash2 size={16} /> Delete local wedding data
        </button>
      </div>
      <p className="form-status" role="status">
        {status}
      </p>
      {confirm && (
        <Modal
          title="Delete local wedding data?"
          onClose={() => setConfirm(false)}
        >
          <p>
            This clears the couple’s draft, publication, guest responses, family
            submissions and uploaded media in this browser.
          </p>
          <div className="button-row">
            <button className="btn outline" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button className="btn primary" onClick={() => void erase()}>
              Delete wedding data
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
