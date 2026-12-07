"use client";
import { LocalVideo } from "./media";
import {
  cloneElement,
  isValidElement,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  FileVideo,
  ImagePlus,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  id,
  sections,
  type Media,
  type Story,
  type Wedding,
  type WeddingEvent,
} from "@/lib/wedding";
import { saveMedia } from "@/lib/media";
import { Photo } from "./ui";

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const labelId = useId();
  const control =
    isValidElement<{ "aria-labelledby"?: string }>(children) &&
    typeof children.type === "string" &&
    ["input", "select", "textarea"].includes(children.type)
      ? cloneElement(children, { "aria-labelledby": labelId })
      : children;
  return (
    <label className="field">
      <span id={labelId}>{label}</span>
      {control}
    </label>
  );
}
export function TextField({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  max = 120,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  max?: number;
}) {
  return (
    <Field label={label}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={max}
      />
    </Field>
  );
}
export function Area({
  label,
  value,
  onChange,
  rows = 3,
  max = 900,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  max?: number;
}) {
  return (
    <Field label={label}>
      <textarea
        value={value}
        rows={rows}
        maxLength={max}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}
export function EventEditor({
  events,
  onChange,
  date,
}: {
  events: WeddingEvent[];
  onChange: (events: WeddingEvent[]) => void;
  date: string;
}) {
  function update(eventId: string, key: keyof WeddingEvent, value: string) {
    onChange(
      events.map((event) =>
        event.id === eventId ? { ...event, [key]: value } : event,
      ),
    );
  }
  function move(index: number, offset: number) {
    const next = [...events];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  }
  return (
    <div className="event-editor">
      {events.length === 0 && (
        <div className="form-empty">
          Add your first ceremony to start the wedding schedule.
        </div>
      )}
      {events.map((event, index) => (
        <details
          key={event.id}
          className="editor-card"
          open={index === events.length - 1}
        >
          <summary>
            <span>{event.name || "New ceremony"}</span>
            <span>{event.date || "Set the date"}</span>
          </summary>
          <div className="editor-card-body">
            <div className="form-grid">
              <TextField
                label="Event name"
                placeholder="Wedding, Haldi, Reception…"
                value={event.name}
                onChange={(value) => update(event.id, "name", value)}
              />
              <TextField
                label="Venue and address"
                value={event.venue}
                onChange={(value) => update(event.id, "venue", value)}
              />
              <TextField
                label="Date"
                type="date"
                value={event.date}
                onChange={(value) => update(event.id, "date", value)}
              />
              <TextField
                label="Start time"
                type="time"
                value={event.time}
                onChange={(value) => update(event.id, "time", value)}
              />
            </div>
            <TextField
              label="Dress code"
              value={event.dress}
              onChange={(value) => update(event.id, "dress", value)}
            />
            <Area
              label="A note for guests"
              value={event.detail}
              onChange={(value) => update(event.id, "detail", value)}
              rows={2}
            />
            <div className="editor-actions">
              <button
                type="button"
                className="icon-btn"
                aria-label={"Move " + (event.name || "event") + " up"}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp size={17} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label={"Move " + (event.name || "event") + " down"}
                disabled={index === events.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown size={17} />
              </button>
              <button
                type="button"
                className="text-link remove-link"
                onClick={() =>
                  onChange(events.filter((row) => row.id !== event.id))
                }
              >
                <Trash2 size={16} /> Remove event
              </button>
            </div>
          </div>
        </details>
      ))}
      <button
        className="btn outline"
        type="button"
        onClick={() =>
          onChange([
            ...events,
            {
              id: id(),
              name: "",
              date,
              time: "",
              venue: "",
              dress: "",
              detail: "",
            },
          ])
        }
      >
        <Plus size={17} /> Add a ceremony
      </button>
    </div>
  );
}
export function StoryEditor({
  story,
  onChange,
}: {
  story: Story[];
  onChange: (story: Story[]) => void;
}) {
  return (
    <div className="event-editor">
      {story.map((chapter, index) => (
        <details
          className="editor-card"
          key={chapter.id}
          open={index === story.length - 1}
        >
          <summary>{chapter.title || "New chapter"}</summary>
          <div className="editor-card-body">
            <div className="form-grid">
              <TextField
                label="Date or year"
                value={chapter.date}
                onChange={(date) =>
                  onChange(
                    story.map((item) =>
                      item.id === chapter.id ? { ...item, date } : item,
                    ),
                  )
                }
              />
              <TextField
                label="Chapter title"
                value={chapter.title}
                onChange={(title) =>
                  onChange(
                    story.map((item) =>
                      item.id === chapter.id ? { ...item, title } : item,
                    ),
                  )
                }
              />
            </div>
            <Area
              label="What happened?"
              value={chapter.text}
              onChange={(text) =>
                onChange(
                  story.map((item) =>
                    item.id === chapter.id ? { ...item, text } : item,
                  ),
                )
              }
            />
            <button
              type="button"
              className="text-link remove-link"
              onClick={() =>
                onChange(story.filter((item) => item.id !== chapter.id))
              }
            >
              <Trash2 size={16} /> Remove chapter
            </button>
          </div>
        </details>
      ))}
      <button
        className="btn outline"
        type="button"
        onClick={() =>
          onChange([...story, { id: id(), date: "", title: "", text: "" }])
        }
      >
        <Plus size={17} /> Add a story chapter
      </button>
    </div>
  );
}
export function MediaEditor({
  media,
  onChange,
  scope = "studio",
  multipleVideos = false,
}: {
  media: Media[];
  onChange: (media: Media[]) => void;
  scope?: string;
  multipleVideos?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function upload(files: FileList) {
    if (busy) return;
    setBusy(true);
    setStatus("Preparing local previews…");
    const next = [...media];
    const issues: string[] = [];
    for (const file of Array.from(files)) {
      const photo = /^image\/(jpeg|png|webp|avif)$/.test(file.type);
      const video = /^video\/(mp4|webm)$/.test(file.type);
      if ((!photo && !video) || file.size > (video ? 24 : 15) * 1024 * 1024) {
        issues.push(
          file.name + " exceeds the limit or uses an unsupported format.",
        );
        continue;
      }
      if (
        video &&
        !multipleVideos &&
        next.some((item) => item.type === "video")
      ) {
        issues.push("Remove the current video before adding another.");
        continue;
      }
      try {
        const { src } = await saveMedia(file, scope);
        next.push({
          id: id(),
          name: file.name,
          type: video ? "video" : "image",
          src,
        });
      } catch {
        issues.push("Could not preview " + file.name + ".");
      }
    }
    if (next.length !== media.length) onChange(next);
    setBusy(false);
    setStatus(
      issues.length
        ? issues.join(" ")
        : String(next.length - media.length) + " file(s) added.",
    );
    if (input.current) input.current.value = "";
  }
  return (
    <div>
      <div
        className={"upload-zone" + (dragging ? " is-dragging" : "")}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void upload(event.dataTransfer.files);
        }}
      >
        <UploadCloud size={28} strokeWidth={1.4} />
        <strong>Drag photos or a video here</strong>
        <p>JPEG, PNG, WebP or AVIF up to 15 MB. MP4 or WebM up to 24 MB.</p>
        <input
          ref={input}
          aria-label="Upload photos and video"
          className="sr-only"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
          onChange={(event) => {
            if (event.target.files) void upload(event.target.files);
          }}
        />
        <button
          className="btn outline"
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
        >
          <ImagePlus size={17} /> Browse files
        </button>
      </div>
      <p className="form-status" role="status">
        {status}
      </p>
      {media.length > 0 && (
        <div className="upload-grid">
          {media.map((item) => (
            <article key={item.id}>
              <div className="upload-thumb">
                {item.type === "image" ? (
                  <Photo src={item.src} alt={item.name} sizes="180px" />
                ) : (
                  <LocalVideo
                    controls
                    preload="metadata"
                    playsInline
                    src={item.src}
                    aria-label={item.name}
                  />
                )}
              </div>
              <span>
                {item.type === "video" && <FileVideo size={14} />} {item.name}
              </span>
              <div className="upload-actions">
                {item.type === "image" &&
                  (media.find((file) => file.type === "image")?.id ===
                  item.id ? (
                    <small>Cover</small>
                  ) : (
                    <button
                      type="button"
                      className="text-link"
                      disabled={busy}
                      onClick={() =>
                        onChange([
                          item,
                          ...media.filter((file) => file.id !== item.id),
                        ])
                      }
                      aria-label={"Use " + item.name + " as cover"}
                    >
                      Use as cover
                    </button>
                  ))}
                <button
                  type="button"
                  className="icon-btn"
                  disabled={busy}
                  onClick={() =>
                    onChange(media.filter((file) => file.id !== item.id))
                  }
                  aria-label={"Remove " + item.name}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
export function VisibilityEditor({
  wedding,
  onChange,
}: {
  wedding: Wedding;
  onChange: (value: Wedding["visible"]) => void;
}) {
  return (
    <fieldset className="visibility-grid">
      <legend>Visible sections</legend>
      {Object.entries(sections).map(([key, label]) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={wedding.visible[key as keyof typeof sections]}
            onChange={(e) =>
              onChange({ ...wedding.visible, [key]: e.target.checked })
            }
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
