"use client";

import { useEffect, useState } from "react";
import {
  ArrowUp,
  Download,
  Eye,
  FileUp,
  ImagePlus,
  Save,
  Trash2,
} from "lucide-react";
import { Area, EventEditor, TextField } from "@/components/builder-fields";
import { PhotoDrop } from "@/components/photo-collection";
import { PreviewFrame } from "@/components/preview-frame";
import { Brand, DeviceToggle, Modal, Photo } from "@/components/ui";
import { downloadFile, readLocal, saveLocal } from "@/lib/local";
import { mediaBlob, saveMedia } from "@/lib/media";
import {
  emptyPilot,
  maxPilotPhotos,
  pilotProblems,
  readPilotExport,
  type PilotWedding,
} from "@/lib/pilot";
import { id } from "@/lib/wedding";
import { PilotInvitation } from "./invitation";

const draftKey = "weddingwells:pilot:draft:v1";

function dataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () =>
      reject(new Error("A photograph could not be included in the export."));
    reader.readAsDataURL(blob);
  });
}

export function PilotEditor({ example }: { example: PilotWedding }) {
  const [wedding, setWedding] = useState(emptyPilot);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [issues, setIssues] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [mobile, setMobile] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [replacement, setReplacement] = useState<PilotWedding>();

  useEffect(() => {
    setWedding(readLocal(draftKey, emptyPilot));
    setReady(true);
  }, []);

  function edit(patch: Partial<PilotWedding>) {
    setWedding((current) => ({ ...current, ...patch }));
    setMessage("");
    setIssues([]);
  }

  function save() {
    setIssues([]);
    setMessage(
      saveLocal(draftKey, wedding)
        ? "Draft saved on this device."
        : "The draft could not be saved. Browser storage may be full.",
    );
  }

  function load(next: PilotWedding) {
    const hasWork = !!(
      wedding.firstName ||
      wedding.secondName ||
      wedding.events.length ||
      wedding.photos.length
    );
    if (hasWork) setReplacement(next);
    else edit(next);
  }

  async function addPhotos(files: File[]) {
    const remaining = maxPilotPhotos - wedding.photos.length;
    if (!files.length || !remaining || busy) return;
    setBusy(true);
    setIssues([]);
    const photos: PilotWedding["photos"] = [];
    let failed = 0;
    for (const file of files.slice(0, remaining)) {
      if (!file.type.startsWith("image/")) {
        failed++;
        continue;
      }
      try {
        const { src } = await saveMedia(file, "pilot-draft");
        photos.push({
          id: id(),
          name:
            "Wedding photograph " + (wedding.photos.length + photos.length + 1),
          src,
        });
      } catch {
        failed++;
      }
    }
    setWedding((current) => ({
      ...current,
      photos: [...current.photos, ...photos].slice(0, maxPilotPhotos),
    }));
    const skipped = files.length - photos.length;
    setMessage(
      photos.length +
        " photograph" +
        (photos.length === 1 ? "" : "s") +
        " added." +
        (skipped
          ? " " +
            skipped +
            " skipped" +
            (failed
              ? " due to the file type, size or photo limit."
              : " due to the photo limit.")
          : ""),
    );
    setBusy(false);
  }

  async function exportDraft() {
    const problems = pilotProblems(wedding);
    if (problems.length) {
      setMessage("");
      setIssues(problems);
      return;
    }
    setBusy(true);
    setIssues([]);
    try {
      const photos = await Promise.all(
        wedding.photos.map(async (photo) => ({
          ...photo,
          src: await dataUrl(await mediaBlob(photo.src)),
        })),
      );
      const printable = readPilotExport({ ...wedding, photos }, true);
      downloadFile(
        printable.sample
          ? "sample-wedding-pilot.json"
          : "wedding-pilot-draft.json",
        JSON.stringify(printable, null, 2),
        "application/json",
      );
      setMessage(
        printable.sample
          ? "Sample draft downloaded."
          : "Draft downloaded for handoff.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The draft could not be exported.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function importDraft(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    try {
      if (file.size > 46_000_000)
        throw new Error("Choose a pilot draft under 46 MB.");
      const next = readPilotExport(JSON.parse(await file.text()), true);
      next.photos = await Promise.all(
        next.photos.map(async (photo) => {
          if (photo.src.startsWith("/assets/")) return photo;
          const blob = await mediaBlob(photo.src);
          const stored = await saveMedia(
            new File([blob], photo.name + ".webp", { type: blob.type }),
            "pilot-draft",
          );
          return { ...photo, src: stored.src };
        }),
      );
      load(next);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The draft could not be imported.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="studio-header">
        <div className="wrap">
          <Brand />
          <span className="dashboard-header-label">First wedding pilot</span>
          <button
            className="btn primary"
            type="button"
            disabled={!ready || busy}
            onClick={save}
          >
            <Save size={17} /> Save draft
          </button>
        </div>
      </header>
      <main id="main" className="pilot-editor-page">
        <div className="wrap">
          <div className="pilot-editor-heading">
            <div>
              <p className="kicker">WeddingWells pilot</p>
              <h1>Wedding invitation editor</h1>
              <p>
                Edit the wedding details, review the guest view and download a
                draft for handoff.
              </p>
            </div>
            <div className="button-row">
              <button
                className="btn outline"
                disabled={!ready || busy}
                type="button"
                onClick={() => load(example)}
              >
                Try the sample
              </button>
              {wedding.sample && (
                <button
                  className="btn outline"
                  type="button"
                  onClick={() => load(emptyPilot)}
                >
                  Start a client draft
                </button>
              )}
              <label className="btn outline upload-csv">
                <FileUp size={17} /> Import draft
                <input
                  aria-label="Import draft"
                  type="file"
                  accept="application/json,.json"
                  disabled={!ready || busy}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    void importDraft(file);
                  }}
                />
              </label>
            </div>
          </div>
          {!ready ? (
            <p role="status">Opening the draft…</p>
          ) : (
            <>
              <button
                className="btn outline pilot-mobile-preview"
                type="button"
                aria-expanded={previewOpen}
                onClick={() => setPreviewOpen((value) => !value)}
              >
                <Eye size={17} />{" "}
                {previewOpen ? "Hide guest preview" : "View guest preview"}
              </button>
              <div
                className={
                  "pilot-editor-layout" +
                  (previewOpen ? " pilot-show-preview" : "")
                }
              >
                <div className="form-stack">
                  {wedding.sample && (
                    <p className="workflow-note">
                      You’re editing the fictional example.
                    </p>
                  )}
                  <section className="form-panel form-stack">
                    <h2>Wedding details</h2>
                    <div className="form-grid">
                      <TextField
                        label="First partner’s name"
                        max={80}
                        value={wedding.firstName}
                        onChange={(firstName) => edit({ firstName })}
                      />
                      <TextField
                        label="Second partner’s name"
                        max={80}
                        value={wedding.secondName}
                        onChange={(secondName) => edit({ secondName })}
                      />
                      <TextField
                        label="Wedding date"
                        type="date"
                        value={wedding.date}
                        onChange={(date) => edit({ date })}
                      />
                      <TextField
                        label="Wedding city or area"
                        value={wedding.city}
                        onChange={(city) => edit({ city })}
                      />
                    </div>
                    <Area
                      label="Invitation message"
                      value={wedding.message}
                      onChange={(value) => edit({ message: value })}
                    />
                  </section>
                  <section className="form-panel form-stack">
                    <h2>Schedule and venues</h2>
                    <EventEditor
                      events={wedding.events}
                      date={wedding.date}
                      onChange={(events) => {
                        if (events.length <= 12) edit({ events });
                        else
                          setMessage("The pilot supports up to 12 ceremonies.");
                      }}
                    />
                  </section>
                  <section className="form-panel form-stack">
                    <h2>Photographs</h2>
                    <p>
                      {wedding.photos.length} of {maxPilotPhotos} photographs.
                      The first one is the invitation cover.
                    </p>
                    <PhotoDrop
                      label="Add photographs"
                      disabled={busy || wedding.photos.length >= maxPilotPhotos}
                      onFiles={(files) => void addPhotos(files)}
                    />
                    {!!wedding.photos.length && (
                      <div className="pilot-draft-photos">
                        {wedding.photos.map((photo, index) => (
                          <article key={photo.id}>
                            <div className="pilot-draft-thumb">
                              <Photo
                                src={photo.src}
                                alt={photo.name}
                                sizes="150px"
                              />
                            </div>
                            <div className="button-row">
                              {index > 0 ? (
                                <button
                                  type="button"
                                  className="icon-btn"
                                  disabled={busy}
                                  aria-label={
                                    "Make photo " + (index + 1) + " the cover"
                                  }
                                  onClick={() =>
                                    edit({
                                      photos: [
                                        photo,
                                        ...wedding.photos.filter(
                                          (item) => item.id !== photo.id,
                                        ),
                                      ],
                                    })
                                  }
                                >
                                  <ArrowUp size={16} />
                                </button>
                              ) : (
                                <span className="pilot-cover-label">
                                  <ImagePlus size={14} /> Cover
                                </span>
                              )}
                              <button
                                type="button"
                                className="icon-btn"
                                disabled={busy}
                                aria-label={"Remove photo " + (index + 1)}
                                onClick={() =>
                                  edit({
                                    photos: wedding.photos.filter(
                                      (item) => item.id !== photo.id,
                                    ),
                                  })
                                }
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                  <div className="form-panel form-stack">
                    <h2>Draft handoff</h2>
                    <p>
                      The draft file contains the event details and photographs
                      for manual setup. Changes here stay in your browser.
                    </p>
                    {issues.length > 0 && (
                      <ul className="pilot-errors" role="alert">
                        {issues.map((issue) => (
                          <li key={issue}>{issue}</li>
                        ))}
                      </ul>
                    )}
                    <div className="button-row">
                      <button
                        className="btn primary"
                        type="button"
                        disabled={busy}
                        onClick={() => void exportDraft()}
                      >
                        <Download size={17} /> Download draft
                      </button>
                      <button
                        className="btn outline"
                        type="button"
                        disabled={busy}
                        onClick={save}
                      >
                        <Save size={17} /> Save draft
                      </button>
                    </div>
                  </div>
                </div>
                <aside
                  className="pilot-editor-preview"
                  aria-label="Guest preview"
                >
                  <div className="preview-toolbar">
                    <strong>Guest preview</strong>
                    <DeviceToggle mobile={mobile} onChange={setMobile} />
                  </div>
                  <div className="builder-preview-stage">
                    <PreviewFrame mobile={mobile}>
                      <PilotInvitation wedding={wedding} preview />
                    </PreviewFrame>
                  </div>
                </aside>
              </div>
            </>
          )}
          <p className="pilot-editor-status form-status" role="status">
            {message}
          </p>
        </div>
      </main>
      {replacement && (
        <Modal
          title="Replace the open draft?"
          onClose={() => setReplacement(undefined)}
        >
          <p>Download or save this draft first if you want to keep a copy.</p>
          <div className="button-row">
            <button
              className="btn outline"
              type="button"
              onClick={() => setReplacement(undefined)}
            >
              Keep editing
            </button>
            <button
              className="btn primary"
              type="button"
              onClick={() => {
                edit(replacement);
                setReplacement(undefined);
              }}
            >
              Replace open draft
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
