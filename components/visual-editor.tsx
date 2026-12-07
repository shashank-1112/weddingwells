"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  designOrder,
  languageKeys,
  languages,
  optionalBlocks,
  type Design,
  type Language,
} from "@/lib/experience";
import { getTheme, themes } from "@/lib/themes";
import {
  demoWedding,
  draftKey,
  id,
  sections,
  type Media,
  type Section,
  type Wedding,
} from "@/lib/wedding";
import { readLocal, saveLocal } from "@/lib/local";
import { saveMedia } from "@/lib/media";
import {
  Area,
  EventEditor,
  Field,
  MediaEditor,
  StoryEditor,
  TextField,
} from "./builder-fields";
import { Invitation } from "./invitation";
import { PhotoDrop } from "./photo-collection";
import { PreviewFrame } from "./preview-frame";
import { Brand, Kicker, Photo } from "./ui";

type History = { past: Wedding[]; current: Wedding; future: Wedding[] };
const initial: History = { past: [], current: demoWedding, future: [] };
const viewModes = [
  ["Mobile", Smartphone],
  ["Tablet", Tablet],
  ["Desktop", Monitor],
] as const;
export function VisualEditor() {
  const [history, setHistory] = useState(initial);
  const [selected, setSelected] = useState("message");
  const [device, setDevice] = useState<(typeof viewModes)[number][0]>("Mobile");
  const [status, setStatus] = useState("");
  const [ready, setReady] = useState(false);
  const [drag, setDrag] = useState<string>();
  const [blockType, setBlockType] =
    useState<keyof typeof optionalBlocks>("note");
  const [locale, setLocale] = useState<Language>("hi");
  const [uploading, setUploading] = useState(false);
  const initialDraft = useRef(demoWedding);
  const inspector = useRef<HTMLDivElement>(null);
  useEffect(() => {
    initialDraft.current = readLocal(draftKey, demoWedding);
    setHistory({ past: [], current: initialDraft.current, future: [] });
    setReady(true);
  }, []);
  const wedding = history.current;
  const design = wedding.design ?? {};
  const order = designOrder(wedding);
  const theme = getTheme(wedding.theme);
  const custom = design.blocks?.find((row) => row.id === selected);
  const label = (key: string) =>
    sections[key as Section] ??
    design.blocks?.find((row) => row.id === key)?.title ??
    key;
  const visible = (key: string) =>
    (wedding.visible as Record<string, boolean>)[key] ?? true;
  function change(patch: Partial<Wedding>) {
    setHistory((value) => ({
      past: [...value.past.slice(-59), value.current],
      current: { ...value.current, ...patch },
      future: [],
    }));
    setStatus("");
  }
  const setDesign = (patch: Partial<Design>) =>
    change({ design: { ...design, ...patch } });
  function undo() {
    setHistory((value) =>
      value.past.length
        ? {
            past: value.past.slice(0, -1),
            current: value.past.at(-1)!,
            future: [value.current, ...value.future],
          }
        : value,
    );
    setStatus("Edit undone.");
  }
  function redo() {
    setHistory((value) =>
      value.future.length
        ? {
            past: [...value.past, value.current],
            current: value.future[0],
            future: value.future.slice(1),
          }
        : value,
    );
    setStatus("Edit restored.");
  }
  function save() {
    const result = saveLocal(draftKey, wedding);
    setStatus(
      result ? "Draft saved in this browser." : "The draft could not be saved.",
    );
    return result;
  }
  function move(from: string, to: string) {
    if (from === to) return;
    const index = order.indexOf(to);
    const next = order.filter((key) => key !== from);
    next.splice(index, 0, from);
    setDesign({ order: next });
  }
  function add() {
    const block = {
      id: "section-" + id().slice(0, 8),
      kind: blockType,
      title: optionalBlocks[blockType],
      text: "",
    };
    setDesign({
      blocks: [...(design.blocks ?? []), block],
      order: [...order, block.id],
    });
    setSelected(block.id);
  }
  function remove(key: string) {
    if (key in sections)
      setDesign({ removed: [...(design.removed ?? []), key] });
    else
      setDesign({
        blocks: design.blocks?.filter((row) => row.id !== key),
        order: order.filter((item) => item !== key),
      });
    if (key === selected) setSelected("message");
  }
  function reset() {
    const previous = initialDraft.current;
    if (selected === "message") change({ message: previous.message });
    else if (selected === "cover") setDesign({ cover: previous.design?.cover });
    else if (selected === "couple")
      change({ bride: previous.bride, groom: previous.groom });
    else if (selected === "story") change({ story: previous.story });
    else if (selected === "events") change({ events: previous.events });
    else if (selected === "gallery" || selected === "film")
      change({ media: previous.media });
    else if (selected === "travel")
      change({ travel: previous.travel, stay: previous.stay });
    else if (selected === "family")
      change({
        bride: { ...wedding.bride, family: previous.bride.family },
        groom: { ...wedding.groom, family: previous.groom.family },
      });
    else if (custom) {
      const original = previous.design?.blocks?.find(
        (row) => row.id === custom.id,
      );
      setDesign({
        blocks: design.blocks?.map((row) =>
          row.id === custom.id
            ? (original ?? {
                ...row,
                title: optionalBlocks[row.kind],
                text: "",
              })
            : row,
        ),
      });
    } else
      change({
        visible: {
          ...wedding.visible,
          [selected]:
            (previous.visible as Record<string, boolean>)[selected] ?? true,
        },
      });
    setStatus("Section reset to its saved starting point.");
  }
  async function replaceCover(files: File[]) {
    if (!files[0]) return;
    setUploading(true);
    try {
      const file = files[0];
      if (!file.type.startsWith("image/"))
        throw new Error("Choose a photograph.");
      const { src } = await saveMedia(file);
      const photo: Media = { id: id(), name: file.name, type: "image", src };
      change({
        media: [photo, ...wedding.media],
        design: { ...design, cover: photo.id },
      });
      setStatus("Cover photograph replaced.");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "The cover could not be saved.",
      );
    } finally {
      setUploading(false);
    }
  }
  function select(key: string, bringIntoView = false) {
    setSelected(key);
    if (bringIntoView && window.matchMedia("(max-width: 800px)").matches)
      inspector.current?.scrollIntoView({ block: "start" });
  }
  const translation = design.translations?.[locale];
  function updateTranslation(data: {
    message?: string;
    events?: Record<string, string>;
  }) {
    setDesign({
      translations: {
        ...design.translations,
        [locale]: { ...translation, ...data },
      },
    });
  }
  const languagesSelected = design.languages ?? ["en"];

  return (
    <>
      <header className="studio-header">
        <div className="wrap">
          <Brand />
          <Link className="text-link" href="/dashboard">
            <ArrowLeft size={17} /> Dashboard
          </Link>
          <button className="btn primary" disabled={!ready} onClick={save}>
            <Save size={17} /> Save draft
          </button>
        </div>
      </header>
      <main id="main" className="studio-page">
        <div className="wrap section visual-editor">
          <div className="dash-panel-head">
            <div>
              <Kicker>WeddingWells Studio</Kicker>
              <h1>Visual website editor</h1>
              <p>
                Select text or a cover photo in the preview, or open a section
                from the page outline.
              </p>
            </div>
            <div className="button-row">
              <button
                className="btn outline"
                disabled={!history.past.length}
                onClick={undo}
              >
                <Undo2 size={16} /> Undo
              </button>
              <button
                className="btn outline"
                disabled={!history.future.length}
                onClick={redo}
              >
                <Redo2 size={16} /> Redo
              </button>
              <Link
                className="btn outline"
                href="/preview"
                onClick={(event) => {
                  if (!save()) event.preventDefault();
                }}
              >
                Preview before publishing <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <p className="form-status" role="status">
            {status}
          </p>
          {!ready ? (
            <p role="status">Loading editor…</p>
          ) : (
            <div className="visual-layout">
              <aside className="form-panel form-stack">
                <h2>Page outline</h2>
                <div className="filter-tabs">
                  <button
                    aria-pressed={selected === "cover"}
                    onClick={() => select("cover")}
                  >
                    Cover
                  </button>
                  <button
                    aria-pressed={selected === "message"}
                    onClick={() => select("message")}
                  >
                    Welcome text
                  </button>
                </div>
                <ol className="section-outline">
                  {order.map((key, index) => (
                    <li
                      key={key}
                      draggable
                      onDragStart={(event) => {
                        setDrag(key);
                        event.dataTransfer.setData("text/plain", key);
                      }}
                      onDragEnd={() => setDrag(undefined)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        const from =
                          drag ?? event.dataTransfer.getData("text/plain");
                        if (order.includes(from)) move(from, key);
                        setDrag(undefined);
                      }}
                    >
                      <button
                        type="button"
                        className="outline-item"
                        aria-pressed={selected === key}
                        onClick={() => select(key)}
                      >
                        <GripVertical size={15} /> {label(key)}
                      </button>
                      <div className="outline-actions">
                        <button
                          className="icon-btn"
                          aria-label={"Move " + label(key) + " up"}
                          disabled={index === 0}
                          onClick={() => move(key, order[index - 1])}
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          className="icon-btn"
                          aria-label={"Move " + label(key) + " down"}
                          disabled={index === order.length - 1}
                          onClick={() => move(key, order[index + 1])}
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          className="icon-btn"
                          aria-label={
                            (visible(key) ? "Hide " : "Show ") + label(key)
                          }
                          onClick={() =>
                            change({
                              visible: {
                                ...wedding.visible,
                                [key]: !visible(key),
                              },
                            })
                          }
                        >
                          {visible(key) ? (
                            <Eye size={14} />
                          ) : (
                            <EyeOff size={14} />
                          )}
                        </button>
                        <button
                          className="icon-btn"
                          aria-label={"Remove " + label(key)}
                          onClick={() => remove(key)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
                <Field label="Section to add">
                  <select
                    value={blockType}
                    onChange={(e) =>
                      setBlockType(
                        e.target.value as keyof typeof optionalBlocks,
                      )
                    }
                  >
                    {Object.entries(optionalBlocks).map(([kind, label]) => (
                      <option key={kind} value={kind}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
                <button className="btn outline" onClick={add}>
                  <Plus size={15} /> Add section
                </button>
                {!!design.removed?.length && (
                  <details className="editor-card">
                    <summary>Restore a removed section</summary>
                    <div className="editor-card-body">
                      {design.removed.map((key) => (
                        <button
                          className="text-link"
                          key={key}
                          type="button"
                          onClick={() => {
                            setDesign({
                              removed: design.removed?.filter(
                                (item) => item !== key,
                              ),
                            });
                            setSelected(key);
                          }}
                        >
                          Restore {label(key)}
                        </button>
                      ))}
                    </div>
                  </details>
                )}
              </aside>
              <div className="visual-canvas">
                <div className="preview-toolbar">
                  <strong>Website canvas</strong>
                  <div
                    className="device-toggle"
                    role="group"
                    aria-label="Visual editor preview size"
                  >
                    {viewModes.map(([view, Icon]) => (
                      <button
                        key={view}
                        type="button"
                        aria-pressed={device === view}
                        onClick={() => setDevice(view)}
                      >
                        <Icon size={16} />
                        <span>{view}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="builder-preview-stage">
                  <PreviewFrame
                    mobile={device === "Mobile"}
                    tablet={device === "Tablet"}
                  >
                    <Invitation
                      wedding={wedding}
                      preview
                      onEdit={(key) => select(key, true)}
                    />
                  </PreviewFrame>
                </div>
              </div>
              <div
                ref={inspector}
                className="form-panel form-stack visual-inspector"
              >
                <h2>
                  {selected === "cover"
                    ? "Cover photograph"
                    : selected === "message"
                      ? "Welcome text"
                      : label(selected)}
                </h2>
                {selected === "message" && (
                  <Area
                    label="Invitation message"
                    value={wedding.message}
                    onChange={(message) => change({ message })}
                  />
                )}
                {selected === "cover" && (
                  <>
                    <PhotoDrop
                      multiple={false}
                      label="Replace photograph"
                      onFiles={(files) => void replaceCover(files)}
                      disabled={uploading}
                    />
                    <div className="album-grid">
                      {wedding.media
                        .filter((item) => item.type === "image")
                        .map((item) => (
                          <button
                            type="button"
                            key={item.id}
                            className="album-picture"
                            aria-label={"Use " + item.name + " as cover"}
                            aria-pressed={design.cover === item.id}
                            onClick={() => setDesign({ cover: item.id })}
                          >
                            <Photo src={item.src} alt={item.name} />
                          </button>
                        ))}
                    </div>
                  </>
                )}
                {selected === "couple" && (
                  <>
                    <TextField
                      label="Bride’s name"
                      value={wedding.bride.name}
                      onChange={(name) =>
                        change({ bride: { ...wedding.bride, name } })
                      }
                    />
                    <Area
                      label="Bride’s introduction"
                      value={wedding.bride.bio}
                      onChange={(bio) =>
                        change({ bride: { ...wedding.bride, bio } })
                      }
                    />
                    <TextField
                      label="Groom’s name"
                      value={wedding.groom.name}
                      onChange={(name) =>
                        change({ groom: { ...wedding.groom, name } })
                      }
                    />
                    <Area
                      label="Groom’s introduction"
                      value={wedding.groom.bio}
                      onChange={(bio) =>
                        change({ groom: { ...wedding.groom, bio } })
                      }
                    />
                  </>
                )}
                {selected === "story" && (
                  <StoryEditor
                    story={wedding.story}
                    onChange={(story) => change({ story })}
                  />
                )}
                {selected === "events" && (
                  <EventEditor
                    events={wedding.events}
                    date={wedding.date}
                    onChange={(events) => change({ events })}
                  />
                )}
                {(selected === "gallery" || selected === "film") && (
                  <MediaEditor
                    multipleVideos
                    media={wedding.media}
                    onChange={(media) => change({ media })}
                  />
                )}
                {selected === "family" && (
                  <>
                    <Area
                      label="Bride’s family"
                      value={wedding.bride.family}
                      onChange={(family) =>
                        change({ bride: { ...wedding.bride, family } })
                      }
                    />
                    <Area
                      label="Groom’s family"
                      value={wedding.groom.family}
                      onChange={(family) =>
                        change({ groom: { ...wedding.groom, family } })
                      }
                    />
                  </>
                )}
                {selected === "travel" && (
                  <>
                    <Area
                      label="Travel information"
                      value={wedding.travel}
                      onChange={(travel) => change({ travel })}
                    />
                    <Area
                      label="Accommodation details"
                      value={wedding.stay}
                      onChange={(stay) => change({ stay })}
                    />
                  </>
                )}
                {custom && (
                  <>
                    <TextField
                      label="Section title"
                      value={custom.title}
                      onChange={(title) =>
                        setDesign({
                          blocks: design.blocks?.map((row) =>
                            row.id === custom.id ? { ...row, title } : row,
                          ),
                        })
                      }
                    />
                    <Area
                      label="Section text"
                      value={custom.text}
                      onChange={(text) =>
                        setDesign({
                          blocks: design.blocks?.map((row) =>
                            row.id === custom.id ? { ...row, text } : row,
                          ),
                        })
                      }
                    />
                  </>
                )}
                <button className="btn outline" onClick={reset}>
                  <RotateCcw size={16} /> Reset section
                </button>
                <details className="editor-card" open>
                  <summary>Style & background</summary>
                  <div className="editor-card-body">
                    <Field label="Experience">
                      <select
                        value={wedding.theme}
                        onChange={(e) =>
                          change({
                            theme: e.target.value,
                            design: {
                              ...design,
                              order: undefined,
                              motion: "theme",
                              layout: "theme",
                            },
                          })
                        }
                      >
                        {themes.map((theme) => (
                          <option key={theme.id} value={theme.id}>
                            {theme.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Typography">
                      <select
                        value={wedding.font}
                        onChange={(e) =>
                          change({ font: e.target.value as Wedding["font"] })
                        }
                      >
                        <option value="theme">Use experience typography</option>
                        <option value="serif">Editorial serif</option>
                        <option value="modern">Modern sans</option>
                        <option value="classic">Classic serif</option>
                      </select>
                    </Field>
                    <div className="form-grid">
                      <Field label="Accent colour">
                        <input
                          type="color"
                          value={wedding.accent || theme.accent}
                          onChange={(e) => change({ accent: e.target.value })}
                        />
                      </Field>
                      <Field label="Background colour">
                        <input
                          type="color"
                          value={design.background || theme.bg}
                          onChange={(e) =>
                            setDesign({ background: e.target.value })
                          }
                        />
                      </Field>
                    </div>
                    {design.palette?.length && (
                      <div className="palette-strip">
                        {design.palette.map((colour) => (
                          <button
                            key={colour}
                            className="colour-chip"
                            style={{ background: colour }}
                            aria-label={"Apply " + colour + " as accent"}
                            onClick={() => change({ accent: colour })}
                          />
                        ))}
                      </div>
                    )}
                    <button
                      className="text-link"
                      onClick={() =>
                        change({
                          accent: "",
                          design: { ...design, background: undefined },
                        })
                      }
                    >
                      Restore theme colours
                    </button>
                    <Field label="Entrance animation">
                      <select
                        value={design.motion ?? "theme"}
                        onChange={(e) =>
                          setDesign({
                            motion: e.target.value as Design["motion"],
                          })
                        }
                      >
                        <option value="theme">Use experience animation</option>
                        <option value="rise">Rise</option>
                        <option value="slide">Slide</option>
                        <option value="zoom">Zoom</option>
                        <option value="turn">Turn</option>
                        <option value="none">Still</option>
                      </select>
                    </Field>
                    {wedding.theme === "wedding-editorial" && (
                      <label className="check-option">
                        <input
                          type="checkbox"
                          checked={design.monochrome !== false}
                          onChange={(e) =>
                            setDesign({ monochrome: e.target.checked })
                          }
                        />{" "}
                        <span>Black-and-white photography</span>
                      </label>
                    )}
                    <Field label="Gallery layout">
                      <select
                        value={design.layout ?? "theme"}
                        onChange={(e) =>
                          setDesign({
                            layout: e.target.value as Design["layout"],
                          })
                        }
                      >
                        <option value="theme">Use experience layout</option>
                        <option value="grid">Grid</option>
                        <option value="mosaic">Asymmetric mosaic</option>
                        <option value="polaroid">Polaroids</option>
                        <option value="strip">Film strip</option>
                      </select>
                    </Field>
                  </div>
                </details>
                <details className="editor-card">
                  <summary>Language & translations</summary>
                  <div className="editor-card-body">
                    <fieldset className="visibility-grid">
                      <legend>Languages for guests</legend>
                      {languageKeys.map((code) => (
                        <label key={code}>
                          <input
                            type="checkbox"
                            checked={languagesSelected.includes(code)}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...languagesSelected, code]
                                : languagesSelected.filter(
                                    (item) => item !== code,
                                  );
                              setDesign({
                                languages: next.length ? next : ["en"],
                                primary: next.includes(design.primary ?? "en")
                                  ? design.primary
                                  : (next[0] ?? "en"),
                              });
                            }}
                          />
                          {languages[code].name}
                        </label>
                      ))}
                    </fieldset>
                    <Field label="Default guest language">
                      <select
                        value={design.primary ?? languagesSelected[0]}
                        onChange={(e) =>
                          setDesign({ primary: e.target.value as Language })
                        }
                      >
                        {languagesSelected.map((code) => (
                          <option value={code} key={code}>
                            {languages[code].name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Edit translations for">
                      <select
                        value={locale}
                        onChange={(e) => setLocale(e.target.value as Language)}
                      >
                        {languageKeys.map((code) => (
                          <option key={code} value={code}>
                            {languages[code].name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Area
                      label="Translated invitation text"
                      value={translation?.message ?? ""}
                      onChange={(message) => updateTranslation({ message })}
                    />
                    {wedding.events.map((event) => (
                      <TextField
                        key={event.id}
                        label={event.name + " translation"}
                        value={translation?.events?.[event.id] ?? ""}
                        onChange={(name) =>
                          updateTranslation({
                            events: {
                              ...translation?.events,
                              [event.id]: name,
                            },
                          })
                        }
                      />
                    ))}
                  </div>
                </details>
              </div>
            </div>
          )}
          <div className="button-row visual-footer">
            <Link
              className="btn primary"
              href="/builder?step=publish"
              onClick={(event) => {
                if (!save()) event.preventDefault();
              }}
            >
              Continue to publishing <ArrowRight size={16} />
            </Link>
            <Link className="text-link" href="/builder" onClick={() => save()}>
              Open guided builder
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
