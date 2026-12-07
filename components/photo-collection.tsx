"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Camera, Download, ImagePlus, QrCode, UploadCloud } from "lucide-react";
import { readLocal, saveLocal, useLocal } from "@/lib/local";
import {
  downloadArchive,
  downloadBlob,
  mediaBlob,
  mediaUsage,
  saveMedia,
} from "@/lib/media";
import {
  emptyPhotos,
  id,
  photoStoreKey,
  type GuestPhoto,
  type Wedding,
} from "@/lib/wedding";
import { privacyDefault, privacyKey } from "@/lib/experience";
import { Field } from "./builder-fields";
import { Modal, Photo, SharePanel } from "./ui";

const groups = ["Candid", "Ceremony", "Portrait", "Details", "Dance floor"];
const supported = /^image\/(jpeg|png|webp|avif)$/;
export function PhotoDrop({
  onFiles,
  label = "Choose photos",
  accept = "image/jpeg,image/png,image/webp,image/avif",
  multiple = true,
  disabled = false,
}: {
  onFiles: (files: File[]) => void;
  label?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [hover, setHover] = useState(false);
  return (
    <div
      className={"upload-zone" + (hover ? " is-dragging" : "")}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setHover(true);
      }}
      onDragLeave={() => setHover(false)}
      onDrop={(event) => {
        event.preventDefault();
        setHover(false);
        if (!disabled)
          onFiles(
            Array.from(event.dataTransfer.files).slice(0, multiple ? 12 : 1),
          );
      }}
    >
      <UploadCloud size={24} />
      <p>Drag and drop or browse your files</p>
      <input
        ref={input}
        className="sr-only"
        aria-label={label}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <button
        className="btn outline"
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        <ImagePlus size={16} />
        {label}
      </button>
    </div>
  );
}
export function GuestPhotoForm({
  slug,
  wedding,
  test = false,
}: {
  slug: string;
  wedding: Wedding;
  test?: boolean;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const { value: privacy } = useLocal(privacyKey(slug), privacyDefault);
  useEffect(() => {
    const preview = files.map((file) => URL.createObjectURL(file));
    setUrls(preview);
    return () => preview.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);
  function select(next: File[]) {
    const allowed = next
      .filter(
        (file) => supported.test(file.type) && file.size <= 15 * 1024 * 1024,
      )
      .slice(0, 12);
    setFiles(allowed);
    setStatus(
      allowed.length === next.length
        ? ""
        : "Choose JPEG, PNG, WebP or AVIF photos up to 15 MB each.",
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!files.length) {
      setStatus("Choose at least one photo.");
      return;
    }
    if (test) {
      setStatus(
        "In the published experience, these photos would be submitted for approval.",
      );
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      const rows = await Promise.all(
        files.map(async (file): Promise<GuestPhoto> => ({
          id: id(),
          name: String(data.get("name")).trim(),
          category: String(data.get("category")),
          event: String(data.get("event")),
          approval: "pending",
          ...(await saveMedia(file, slug)),
        })),
      );
      if (
        !saveLocal(photoStoreKey(slug), [
          ...rows,
          ...readLocal(photoStoreKey(slug), emptyPhotos),
        ])
      )
        throw new Error("Could not save the submission.");
      form.reset();
      setFiles([]);
      setStatus("Photos submitted for the couple’s approval.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not save the photos.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!privacy.uploads)
    return (
      <p className="form-empty">
        Photo submissions for this wedding are closed.
      </p>
    );
  return (
    <form className="invite-form form-stack" onSubmit={submit}>
      <Field label="Your name">
        <input required name="name" maxLength={90} />
      </Field>
      <div className="form-grid">
        <Field label="Photo category">
          <select name="category">
            {groups.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </Field>
        <Field label="Wedding event">
          <select name="event">
            <option value="">Across the wedding</option>
            {wedding.events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <PhotoDrop onFiles={select} disabled={busy} />
      {urls.length > 0 && (
        <div className="album-grid">
          {urls.map((url, index) => (
            <div className="album-picture" key={url}>
              <Photo src={url} alt={files[index]?.name ?? "Selected photo"} />
            </div>
          ))}
        </div>
      )}
      <button className="btn primary" disabled={busy}>
        <Camera size={17} />
        {busy ? "Uploading locally…" : "Submit photos"}
      </button>
      <p className="form-status" role="status">
        {status}
      </p>
    </form>
  );
}
export function ArchiveButton({
  files,
  label = "Download album archive",
}: {
  files: { name: string; src: string }[];
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function download() {
    setBusy(true);
    setStatus("");
    try {
      await downloadArchive(files, "weddingwells-memories");
      setStatus("Archive prepared.");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "The archive could not be opened.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        className="btn outline"
        type="button"
        disabled={busy || !files.length}
        onClick={download}
      >
        <Download size={16} />
        {busy ? "Preparing archive…" : label}
      </button>
      <p className="form-status" role="status">
        {status}
      </p>
    </div>
  );
}
export function PhotoAlbum({
  wedding,
  slug,
  manage = false,
  preview = false,
  path,
  allowedEvents,
}: {
  wedding: Wedding;
  slug: string;
  manage?: boolean;
  preview?: boolean;
  path?: string;
  allowedEvents?: string[];
}) {
  const { value: savedRows } = useLocal(photoStoreKey(slug), emptyPhotos);
  const rows = savedRows.filter(
    (row) => !allowedEvents || !row.event || allowedEvents.includes(row.event),
  );
  const { value: privacy } = useLocal(privacyKey(slug), privacyDefault);
  const [scope, setScope] = useState("Approved");
  const [category, setCategory] = useState("");
  const [event, setEvent] = useState("");
  const [share, setShare] = useState(false);
  const [selected, setSelected] = useState<GuestPhoto>();
  const [usage, setUsage] = useState(0);
  const [status, setStatus] = useState("");
  const approved = rows.filter(
    (row) => !row.approval || row.approval === "approved",
  );
  const visible = (
    manage && !preview && scope !== "Private preview"
      ? rows.filter(
          (row) => (row.approval ?? "approved") === scope.toLowerCase(),
        )
      : approved
  ).filter(
    (row) =>
      (!event || row.event === event) &&
      (!category || row.category === category),
  );
  useEffect(() => {
    if (manage)
      void mediaUsage()
        .then(setUsage)
        .catch(() => {});
  }, [savedRows, manage]);
  if (!manage && privacy.album === "private")
    return <p>This album is private in this browser demonstration.</p>;
  return (
    <div className="form-stack">
      {manage && (
        <div className="dash-panel-head">
          <div>
            <h2>Photo collection</h2>
            <p>
              {(usage / 1024 / 1024).toFixed(2)} MB of uploaded media stored in
              this browser
            </p>
          </div>
          <div className="button-row">
            <Link className="btn outline" href={path + "/photos"}>
              Guest upload page
            </Link>
            <button className="btn primary" onClick={() => setShare(true)}>
              <QrCode size={17} /> Upload QR
            </button>
          </div>
        </div>
      )}
      {manage && (
        <div className="filter-tabs" role="group" aria-label="Album view">
          {["Approved", "Pending", "Hidden", "Private preview"].map((tab) => (
            <button
              key={tab}
              aria-pressed={scope === tab}
              onClick={() => setScope(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      )}
      {scope === "Private preview" && (
        <p>
          Couple’s preview of approved photographs. Frontend visibility settings
          are a local demonstration.
        </p>
      )}
      <div className="form-grid">
        <Field label="Filter categories">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {groups.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </Field>
        <Field label="Filter events">
          <select value={event} onChange={(e) => setEvent(e.target.value)}>
            <option value="">All events</option>
            {wedding.events.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {!visible.length && (
        <p className="form-empty">There are no photographs in this view yet.</p>
      )}
      <div className="album-grid">
        {visible.map((row) => (
          <article className="workflow-card" key={row.id}>
            <button
              className="album-picture"
              aria-label={"View photo by " + row.name}
              onClick={() => setSelected(row)}
            >
              <Photo src={row.src} alt={"Photo by " + row.name} />
            </button>
            <p>
              {row.name} · {row.category ?? "Guest photo"}
            </p>
            {manage && scope !== "Private preview" && (
              <div className="button-row">
                {(["approved", "hidden"] as const).map((state) => (
                  <button
                    className="btn outline"
                    disabled={(row.approval ?? "approved") === state}
                    key={state}
                    onClick={() =>
                      setStatus(
                        saveLocal(
                          photoStoreKey(slug),
                          rows.map((item) =>
                            item.id === row.id
                              ? { ...item, approval: state }
                              : item,
                          ),
                        )
                          ? "Photo status updated."
                          : "Could not save photo status.",
                      )
                    }
                  >
                    {state === "approved" ? "Approve" : "Hide"}
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
      {(privacy.downloads || manage) && (
        <ArchiveButton
          files={approved.map((row) => ({
            name: row.name + ".webp",
            src: row.src,
          }))}
        />
      )}
      <p className="form-status" role="status">
        {status}
      </p>
      {share && path && (
        <Modal title="Wedding photo upload QR" onClose={() => setShare(false)}>
          <SharePanel
            path={path + "/photos"}
            title="Share your wedding photos"
          />
        </Modal>
      )}
      {selected && (
        <Modal
          title={"Photo by " + selected.name}
          onClose={() => setSelected(undefined)}
        >
          <div className="lightbox-image">
            <Photo
              src={selected.src}
              alt={"Photo by " + selected.name}
              style={{ objectFit: "contain" }}
            />
          </div>
          {(privacy.downloads || manage) && (
            <button
              className="btn outline"
              onClick={() =>
                void mediaBlob(selected.src)
                  .then((blob) =>
                    downloadBlob(
                      "wedding-photo." + (blob.type.split("/")[1] || "webp"),
                      blob,
                    ),
                  )
                  .catch(() => setStatus("The photo is unavailable."))
              }
            >
              Download photograph
            </button>
          )}
        </Modal>
      )}
    </div>
  );
}
export function PhotoDiscovery({ photos }: { photos: GuestPhoto[] }) {
  const [selected, setSelected] = useState<File>();
  const [result, setResult] = useState(false);
  return (
    <section className="form-panel form-stack">
      <h2>AI Photo Discovery</h2>
      <p>
        Try the selfie-search flow. This simulation shows a sample set of
        approved photos. Your selfie stays in memory for this session, and
        facial recognition is not performed.
      </p>
      <PhotoDrop
        label="Choose a demo selfie"
        multiple={false}
        onFiles={(files) => {
          setSelected(files.find((file) => supported.test(file.type)));
          setResult(false);
        }}
      />
      {selected && <p>{selected.name}</p>}
      <button
        className="btn primary"
        disabled={!selected}
        onClick={() => setResult(true)}
      >
        Preview discovery results
      </button>
      {result && (
        <>
          <p role="status">
            {photos.length
              ? "Illustrative results from the approved collection."
              : "There are no approved photographs to display yet."}
          </p>
          <div className="album-grid">
            {photos.slice(0, 4).map((row) => (
              <div className="album-picture" key={row.id}>
                <Photo
                  src={row.src}
                  alt={"Demonstration photo by " + row.name}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
