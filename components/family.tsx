"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AudioLines, HeartHandshake, Send, Trash2 } from "lucide-react";
import {
  familyGroups,
  familyKey,
  emptyFamily,
  familyExamples,
  type Contribution,
} from "@/lib/contributions";
import { readLocal, saveLocal, useLocal } from "@/lib/local";
import { saveMedia } from "@/lib/media";
import { id } from "@/lib/wedding";
import { Field } from "./builder-fields";
import { Photo, Modal } from "./ui";
import { VoiceInvitation } from "./media";

export function useFamily(slug: string, sample = false) {
  return useLocal(familyKey(slug), sample ? familyExamples : emptyFamily).value;
}
export function FamilyCards({ rows }: { rows: Contribution[] }) {
  return (
    <div className="family-contributions">
      {rows.map((row) => (
        <article key={row.id}>
          {row.photo && (
            <div className="family-photo">
              <Photo src={row.photo} alt={"Photograph shared by " + row.name} />
            </div>
          )}
          <p className="eyebrow">{row.group}</p>
          <h3>{row.name}</h3>
          {row.intro && <p>{row.intro}</p>}
          {row.blessing && <blockquote>“{row.blessing}”</blockquote>}
          {row.message && <p>{row.message}</p>}
          {row.story && <p>{row.story}</p>}
          {row.audio && (
            <VoiceInvitation
              src={row.audio}
              title={"An invitation from " + row.name}
            />
          )}
        </article>
      ))}
    </div>
  );
}
export function ContributionForm({
  slug,
  existing,
  onSaved,
}: {
  slug: string;
  existing?: Contribution;
  onSaved?: () => void;
}) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    if (
      !field("name") ||
      (!existing?.photo &&
        !existing?.audio &&
        !["intro", "blessing", "message", "story"].some((key) => field(key)) &&
        !["photo", "audio"].some((key) => {
          const file = data.get(key);
          return file instanceof File && file.size > 0;
        }))
    ) {
      setStatus("Add a name and at least one contribution.");
      return;
    }
    setBusy(true);
    try {
      const row: Contribution = {
        id: existing?.id ?? id(),
        name: field("name"),
        group: field("group") as Contribution["group"],
        intro: field("intro"),
        blessing: field("blessing"),
        message: field("message"),
        story: field("story"),
        status: existing?.status ?? "pending",
        photo: existing?.photo,
        audio: existing?.audio,
      };
      for (const kind of ["photo", "audio"] as const) {
        const file = data.get(kind);
        if (file instanceof File && file.size) {
          if (!file.type.startsWith(kind === "photo" ? "image/" : "audio/"))
            throw new Error("Choose the correct file type.");
          row[kind] = (await saveMedia(file, slug)).src;
        }
      }
      const rows = readLocal(
        familyKey(slug),
        slug === "aarav-and-ananya" ? familyExamples : emptyFamily,
      );
      if (
        !saveLocal(
          familyKey(slug),
          existing
            ? rows.map((item) => (item.id === row.id ? row : item))
            : [row, ...rows],
        )
      )
        throw new Error("The contribution could not be saved.");
      if (!existing) form.reset();
      setStatus(
        existing
          ? "Changes saved."
          : "Contribution submitted for review in this browser.",
      );
      onSaved?.();
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Could not save the contribution.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form-stack" onSubmit={submit}>
      <div className="form-grid">
        <Field label="Your name">
          <input
            name="name"
            required
            maxLength={90}
            defaultValue={existing?.name}
          />
        </Field>
        <Field label="Relationship">
          <select name="group" defaultValue={existing?.group}>
            {familyGroups.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Family introduction">
        <textarea
          name="intro"
          rows={2}
          maxLength={300}
          defaultValue={existing?.intro}
        />
      </Field>
      <div className="form-grid">
        <Field label="Written blessing">
          <textarea
            name="blessing"
            rows={2}
            maxLength={500}
            defaultValue={existing?.blessing}
          />
        </Field>
        <Field label="Personal message">
          <textarea
            name="message"
            rows={2}
            maxLength={500}
            defaultValue={existing?.message}
          />
        </Field>
      </div>
      <Field label="A memory or family story">
        <textarea
          name="story"
          rows={3}
          maxLength={800}
          defaultValue={existing?.story}
        />
      </Field>
      <div className="form-grid">
        <Field label="Family photograph">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            name="photo"
          />
        </Field>
        <Field label="Recorded audio invitation">
          <input type="file" accept="audio/*" name="audio" />
        </Field>
      </div>
      <button className="btn primary" disabled={busy}>
        {busy
          ? "Saving…"
          : existing
            ? "Save contribution"
            : "Submit contribution"}{" "}
        <Send size={16} />
      </button>
      <p className="form-status" role="status">
        {status}
      </p>
    </form>
  );
}
export function FamilyManager({ slug, path }: { slug: string; path: string }) {
  const rows = useFamily(slug, slug === "aarav-and-ananya");
  const [editing, setEditing] = useState<Contribution>();
  const [removing, setRemoving] = useState<Contribution>();
  const [status, setStatus] = useState("");
  function update(next: Contribution[]) {
    setStatus(
      saveLocal(familyKey(slug), next)
        ? "Family contributions updated."
        : "Changes could not be saved.",
    );
  }
  return (
    <div className="dash-panel form-stack">
      <div className="dash-panel-head">
        <div>
          <h2>Family contributions</h2>
          <p>
            Review family stories, blessings, pictures and voice invitations.
          </p>
        </div>
        <Link className="btn outline" href={path + "/family"}>
          <HeartHandshake size={17} /> Contribution page
        </Link>
      </div>
      {!rows.length && (
        <p className="form-empty">Shared contributions will appear here.</p>
      )}
      {rows.map((row) => (
        <article className="workflow-card" key={row.id}>
          <div className="dash-panel-head">
            <div>
              <p className="eyebrow">
                {row.group} · {row.status}
              </p>
              <h3>{row.name}</h3>
            </div>
            {row.audio && <AudioLines size={22} />}
          </div>
          <p>{row.intro || row.blessing || row.message || row.story}</p>
          {row.audio && (
            <VoiceInvitation
              src={row.audio}
              title={"Voice note from " + row.name}
            />
          )}
          <div className="button-row">
            <button
              className="btn primary"
              disabled={row.status === "approved"}
              onClick={() =>
                update(
                  rows.map((item) =>
                    item.id === row.id ? { ...item, status: "approved" } : item,
                  ),
                )
              }
            >
              Approve
            </button>
            <button
              className="btn outline"
              disabled={row.status === "hidden"}
              onClick={() =>
                update(
                  rows.map((item) =>
                    item.id === row.id ? { ...item, status: "hidden" } : item,
                  ),
                )
              }
            >
              Hide
            </button>
            <button className="btn outline" onClick={() => setEditing(row)}>
              Edit
            </button>
            <button
              className="icon-btn"
              aria-label={"Remove " + row.name}
              onClick={() => setRemoving(row)}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </article>
      ))}
      <p className="form-status" role="status">
        {status}
      </p>
      {editing && (
        <Modal title="Edit contribution" onClose={() => setEditing(undefined)}>
          <ContributionForm
            slug={slug}
            existing={editing}
            onSaved={() => setEditing(undefined)}
          />
        </Modal>
      )}
      {removing && (
        <Modal
          title="Remove contribution"
          onClose={() => setRemoving(undefined)}
        >
          <p>Remove the contribution from {removing.name}?</p>
          <button
            className="btn primary"
            onClick={() => {
              update(rows.filter((row) => row.id !== removing.id));
              setRemoving(undefined);
            }}
          >
            Remove contribution
          </button>
        </Modal>
      )}
    </div>
  );
}
