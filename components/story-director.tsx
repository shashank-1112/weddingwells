"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Film,
  ImagePlus,
  Layers,
  RotateCcw,
  Save,
  WandSparkles,
} from "lucide-react";
import {
  analysisSteps,
  briefDefaults,
  buildDirection,
  inspectPhotos,
  recommend,
  styles,
  type Brief,
  type ImageReport,
} from "@/lib/director";
import { getTheme } from "@/lib/themes";
import { languageKeys, languages } from "@/lib/experience";
import {
  demoWedding,
  draftKey,
  id,
  newWedding,
  type Media,
  type Wedding,
} from "@/lib/wedding";
import { readLocal, saveLocal } from "@/lib/local";
import { saveMedia } from "@/lib/media";
import { noClients, partnerClientKey, partnerPreview } from "@/lib/partners";
import {
  Area,
  EventEditor,
  Field,
  MediaEditor,
  StoryEditor,
  TextField,
} from "./builder-fields";
import { Invitation } from "./invitation";
import { PreviewFrame } from "./preview-frame";
import { Kicker, Photo, ThemeArtwork } from "./ui";

export function StoryDirector({ clientId }: { clientId?: string }) {
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [input, setInput] = useState<Wedding>(() => newWedding());
  const [brief, setBrief] = useState<Brief>(briefDefaults);
  const [reports, setReports] = useState<ImageReport[]>([]);
  const [generation, setGeneration] = useState(0);
  const [result, setResult] = useState<Wedding>();
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState(false);
  const [mobile, setMobile] = useState(true);
  const [clientReview, setClientReview] = useState("");

  useEffect(() => {
    const client = clientId
      ? readLocal(partnerClientKey, noClients).find(
          (item) => item.id === clientId,
        )
      : undefined;
    setInput(
      client?.wedding ?? readLocal(draftKey, newWedding("cinematic-luxury")),
    );
    setReady(!clientId || !!client);
    if (clientId && !client)
      setStatus("Open the director from an existing partner client.");
  }, [clientId]);
  const patch = (changes: Partial<Wedding>) =>
    setInput((wedding) => ({ ...wedding, ...changes }));
  const updateBrief = (changes: Partial<Brief>) =>
    setBrief((value) => ({ ...value, ...changes }));
  function loadSample() {
    setInput({
      ...demoWedding,
      theme: "cinematic-luxury",
      story: [demoWedding.story[1]],
    });
    setBrief({
      ...briefDefaults,
      meeting:
        "We met in a Mumbai café during the monsoon and stayed until closing.",
      proposal:
        "Aarav proposed by Lake Pichola while both families waited just out of sight.",
      aesthetic: "Warm, film-inspired and softly lit",
      traditions: "Family blessings and a lakeside Hindu wedding",
      venue: "Jagmandir Island Palace, Udaipur",
    });
    setStatus("");
  }
  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !input.bride.name.trim() ||
      !input.groom.name.trim() ||
      !brief.meeting.trim() ||
      !brief.proposal.trim()
    ) {
      setStatus("Add both names, how you met and your proposal story.");
      return;
    }
    setStep(2);
    setStatus("");
    setBusy(true);
    setProgress(1);
    const analysis = await inspectPhotos(input.media);
    setProgress(4);
    setReports(analysis);
    setResult(buildDirection(input, brief, analysis, generation));
    setProgress(8);
    setBusy(false);
  }
  function selectTheme(themeId: string) {
    if (!result) return;
    const next = buildDirection(input, brief, reports, generation, themeId);
    setResult({
      ...next,
      story: result.story,
      message: result.message,
      media: result.media,
      design: {
        ...next.design,
        cover: result.design?.cover,
        captions: result.design?.captions,
      },
    });
    setSaved(false);
  }
  async function regenerate() {
    if (!result || busy) return;
    setBusy(true);
    const version = generation + 1;
    const analysis = await inspectPhotos(result.media);
    const suggested = buildDirection(
      { ...input, media: result.media },
      brief,
      analysis,
      version,
    );
    setReports(analysis);
    setGeneration(version);
    setResult(suggested);
    setSaved(false);
    setStatus(
      "Alternative direction generated from the same brief. Review it before saving.",
    );
    setBusy(false);
  }
  function save() {
    if (!result) return;
    if (clientId) {
      const clients = readLocal(partnerClientKey, noClients);
      const client = clients.find((item) => item.id === clientId);
      if (
        !client ||
        !saveLocal(
          partnerClientKey,
          clients.map((item) =>
            item.id === clientId
              ? { ...item, wedding: result, state: "Draft" }
              : item,
          ),
        )
      ) {
        setStatus("The client experience could not be saved.");
        return;
      }
      setClientReview(partnerPreview(client));
    } else if (!saveLocal(draftKey, result)) {
      setStatus("The draft could not be saved in this browser.");
      return;
    }
    setSaved(true);
    setStatus(
      clientId
        ? "Direction saved to the client record."
        : "Experience saved to your wedding draft.",
    );
  }
  function move(index: number, direction: number) {
    if (!result) return;
    const next = [...result.media];
    [next[index], next[index + direction]] = [
      next[index + direction],
      next[index],
    ];
    setResult({ ...result, media: next });
    setSaved(false);
  }
  async function replace(item: Media, file?: File) {
    if (!result || !file) return;
    try {
      if (!file.type.startsWith("image/"))
        throw new Error("Choose an image file for this photograph.");
      const { src } = await saveMedia(file, clientId ?? "studio");
      setResult((current) =>
        current
          ? {
              ...current,
              media: current.media.map((row) =>
                row.id === item.id ? { ...row, src, name: file.name } : row,
              ),
            }
          : current,
      );
      setSaved(false);
      setStatus("Photograph replaced.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "The file could not be saved.",
      );
    }
  }

  return (
    <section className="section workflow-page">
      <div className="wrap workflow-wrap">
        <div className="section-head director-head">
          <Kicker>WeddingWells Story Studio</Kicker>
          <h1>
            AI Wedding
            <br />
            Story Director
          </h1>
          <p>
            A guided frontend simulation. Image dimensions, brightness, exact
            duplicates and dominant colours are measured locally. Story and
            design suggestions follow editable templates.
          </p>
          <div className="button-row">
            <button
              className="btn outline"
              disabled={!ready || busy}
              onClick={() => {
                loadSample();
                setStep(0);
                setResult(undefined);
              }}
            >
              Use a sample brief
            </button>
            <Link
              className="text-link"
              href={clientId ? "/partners/dashboard" : "/dashboard"}
            >
              <ArrowLeft size={16} />{" "}
              {clientId ? "Partner dashboard" : "Couple dashboard"}
            </Link>
          </div>
        </div>
        <nav className="workflow-stepper" aria-label="Director steps">
          {["The couple & media", "The story brief", "Direction & preview"].map(
            (label, index) => (
              <button
                key={label}
                type="button"
                disabled={busy || (index > step && !(index === 2 && result))}
                aria-current={step === index ? "step" : undefined}
                onClick={() => setStep(index)}
              >
                <span>0{index + 1}</span>
                {label}
              </button>
            ),
          )}
        </nav>
        {ready && step === 0 && (
          <form
            className="form-panel form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              setStep(1);
              setStatus("");
            }}
          >
            <h2>The couple & media</h2>
            <div className="form-grid">
              <TextField
                label="Bride’s name"
                value={input.bride.name}
                onChange={(name) => patch({ bride: { ...input.bride, name } })}
              />
              <TextField
                label="Groom’s name"
                value={input.groom.name}
                onChange={(name) => patch({ groom: { ...input.groom, name } })}
              />
              <TextField
                label="Wedding date"
                type="date"
                value={input.date}
                onChange={(date) => patch({ date })}
              />
              <TextField
                label="City or destination"
                value={input.city}
                onChange={(city) => patch({ city })}
              />
            </div>
            <div className="form-grid">
              <Area
                label="About the bride"
                rows={2}
                value={input.bride.bio}
                onChange={(bio) => patch({ bride: { ...input.bride, bio } })}
              />
              <Area
                label="About the groom"
                rows={2}
                value={input.groom.bio}
                onChange={(bio) => patch({ groom: { ...input.groom, bio } })}
              />
            </div>
            <h3>Pre-wedding photographs & video clips</h3>
            <MediaEditor
              scope={clientId ?? "studio"}
              multipleVideos
              media={input.media}
              onChange={(media) => patch({ media })}
            />
            <div className="button-row">
              <button className="btn primary">
                Write the brief <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}
        {ready && step === 1 && (
          <form className="form-panel form-stack" onSubmit={generate}>
            <h2>The story brief</h2>
            <div className="form-grid">
              <Area
                label="How did you meet?"
                value={brief.meeting}
                onChange={(meeting) => updateBrief({ meeting })}
              />
              <Area
                label="Tell us about the proposal"
                value={brief.proposal}
                onChange={(proposal) => updateBrief({ proposal })}
              />
            </div>
            <h3>Relationship milestones</h3>
            <StoryEditor
              story={input.story}
              onChange={(story) => patch({ story })}
            />
            <div className="form-grid">
              <TextField
                label="Wedding aesthetic"
                value={brief.aesthetic}
                onChange={(aesthetic) => updateBrief({ aesthetic })}
              />
              <TextField
                label="Cultural traditions"
                value={brief.traditions}
                onChange={(traditions) => updateBrief({ traditions })}
              />
              <TextField
                label="Wedding venue"
                value={brief.venue}
                onChange={(venue) => updateBrief({ venue })}
              />
              <Field label="Storytelling style">
                <select
                  value={brief.style}
                  onChange={(e) => updateBrief({ style: e.target.value })}
                >
                  {styles.map((style) => (
                    <option key={style}>{style}</option>
                  ))}
                </select>
              </Field>
              <Field label="Favourite colour">
                <input
                  type="color"
                  value={brief.colour}
                  onChange={(e) => updateBrief({ colour: e.target.value })}
                />
              </Field>
            </div>
            <fieldset className="event-options">
              <legend>Invitation languages</legend>
              {languageKeys.map((code) => (
                <label key={code}>
                  <input
                    type="checkbox"
                    checked={brief.languages.includes(code)}
                    onChange={(e) =>
                      updateBrief({
                        languages: e.target.checked
                          ? [...brief.languages, code]
                          : brief.languages.filter((item) => item !== code)
                                .length
                            ? brief.languages.filter((item) => item !== code)
                            : ["en"],
                      })
                    }
                  />
                  {languages[code].name}
                </label>
              ))}
            </fieldset>
            <details className="editor-card">
              <summary>Add ceremony details</summary>
              <div className="editor-card-body">
                <EventEditor
                  events={input.events}
                  date={input.date}
                  onChange={(events) => patch({ events })}
                />
              </div>
            </details>
            <div className="button-row">
              <button
                type="button"
                className="btn outline"
                onClick={() => setStep(0)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button className="btn primary">
                <WandSparkles size={17} /> Generate a direction
              </button>
            </div>
          </form>
        )}
        {step === 2 && (
          <div className="form-stack">
            <section className="form-panel">
              <div className="dash-panel-head">
                <div>
                  <h2>Analysis & direction</h2>
                  <p>Local measurements and simulated creative suggestions</p>
                </div>
                <Film size={27} />
              </div>
              <progress
                max={8}
                value={progress}
                aria-label="Analysis progress"
              />
              <ul className="analysis-list">
                {analysisSteps.map((label, index) => (
                  <li key={label}>
                    {progress > index ? (
                      <Check size={16} />
                    ) : (
                      <Layers size={16} />
                    )}{" "}
                    {label}
                    <small>{index < 4 ? "Local checks" : "Simulated"}</small>
                  </li>
                ))}
              </ul>
              {busy && <p role="status">Reviewing your photographs…</p>}
              {reports.length > 0 && (
                <details className="editor-card">
                  <summary>Photograph report ({reports.length})</summary>
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Photo</th>
                          <th>Dimensions</th>
                          <th>Brightness</th>
                          <th>Quality note</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.map((row) => (
                          <tr key={row.id}>
                            <th>{row.name}</th>
                            <td>
                              {row.width} × {row.height}
                            </td>
                            <td>{row.brightness}</td>
                            <td>
                              {row.issue ||
                                (row.duplicate
                                  ? "Exact duplicate"
                                  : Math.min(row.width, row.height) < 640
                                    ? "Small for a full-screen cover"
                                    : row.brightness < 55
                                      ? "Low light"
                                      : "Suitable for preview")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}
            </section>
            {result && (
              <div className="director-results">
                <div className="form-stack">
                  <section className="form-panel form-stack">
                    <div className="dash-panel-head">
                      <div>
                        <h2>Compare directions</h2>
                        <p>Select a layout to see it in the live preview.</p>
                      </div>
                      <button
                        className="btn outline"
                        disabled={busy}
                        onClick={() => void regenerate()}
                      >
                        <RotateCcw size={16} /> Regenerate
                      </button>
                    </div>
                    <div className="director-themes">
                      {recommend(brief, generation).map((themeId) => (
                        <button
                          type="button"
                          key={themeId}
                          aria-pressed={result.theme === themeId}
                          onClick={() => selectTheme(themeId)}
                        >
                          <div>
                            <ThemeArtwork theme={getTheme(themeId)} />
                          </div>
                          <strong>{getTheme(themeId).name}</strong>
                        </button>
                      ))}
                    </div>
                    <Field label="Change recommended experience">
                      <select
                        value={result.theme}
                        onChange={(e) => selectTheme(e.target.value)}
                      >
                        {recommend(brief, generation).map((themeId) => (
                          <option key={themeId} value={themeId}>
                            {getTheme(themeId).name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <div className="palette-strip">
                      {result.design?.palette?.map((colour) => (
                        <button
                          key={colour}
                          type="button"
                          className="colour-chip"
                          title={"Use " + colour}
                          aria-label={"Use colour " + colour}
                          style={{ background: colour }}
                          onClick={() => {
                            setResult({ ...result, accent: colour });
                            setSaved(false);
                          }}
                        />
                      ))}
                    </div>
                  </section>
                  <section className="form-panel form-stack">
                    <h2>Refine the story</h2>
                    <Area
                      label="Invitation message"
                      value={result.message}
                      onChange={(message) => {
                        setResult({ ...result, message });
                        setSaved(false);
                      }}
                    />
                    <StoryEditor
                      story={result.story}
                      onChange={(story) => {
                        setResult({ ...result, story });
                        setSaved(false);
                      }}
                    />
                    <h3>Photo sequence & captions</h3>
                    {result.media.map(
                      (item, index) =>
                        item.type === "image" && (
                          <article
                            className="workflow-card media-sequence"
                            key={item.id}
                          >
                            <div className="sequence-picture">
                              <Photo src={item.src} alt={item.name} />
                            </div>
                            <div className="form-stack">
                              <TextField
                                label="Caption"
                                value={result.design?.captions?.[item.id] ?? ""}
                                onChange={(caption) => {
                                  setResult({
                                    ...result,
                                    design: {
                                      ...result.design,
                                      captions: {
                                        ...result.design?.captions,
                                        [item.id]: caption,
                                      },
                                    },
                                  });
                                  setSaved(false);
                                }}
                              />
                              <div className="button-row">
                                <button
                                  className="icon-btn"
                                  disabled={index === 0}
                                  aria-label="Move photograph up"
                                  onClick={() => move(index, -1)}
                                >
                                  <ArrowUp size={16} />
                                </button>
                                <button
                                  className="icon-btn"
                                  disabled={index === result.media.length - 1}
                                  aria-label="Move photograph down"
                                  onClick={() => move(index, 1)}
                                >
                                  <ArrowDown size={16} />
                                </button>
                                <label className="text-link upload-csv">
                                  <ImagePlus size={17} /> Replace
                                  <input
                                    aria-label={"Replace " + item.name}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/avif"
                                    onChange={(e) =>
                                      void replace(item, e.target.files?.[0])
                                    }
                                  />
                                </label>
                                <button
                                  className="text-link"
                                  onClick={() => {
                                    setResult({
                                      ...result,
                                      design: {
                                        ...result.design,
                                        cover: item.id,
                                      },
                                    });
                                    setSaved(false);
                                  }}
                                >
                                  {result.design?.cover === item.id
                                    ? "Selected cover"
                                    : "Use as cover"}
                                </button>
                              </div>
                            </div>
                          </article>
                        ),
                    )}
                  </section>
                  <div className="button-row">
                    <button className="btn primary" onClick={save}>
                      <Save size={17} /> Save generated experience
                    </button>
                    {saved && (
                      <Link
                        className="btn outline"
                        href={clientReview || "/editor"}
                      >
                        {clientId
                          ? "Open client preview"
                          : "Open visual editor"}{" "}
                        <ArrowRight size={17} />
                      </Link>
                    )}
                    <button className="text-link" onClick={() => setStep(1)}>
                      Edit the brief
                    </button>
                  </div>
                </div>
                <aside className="director-preview">
                  <div className="preview-toolbar">
                    <strong>Live wedding preview</strong>
                    <div className="device-toggle">
                      <button
                        aria-pressed={mobile}
                        onClick={() => setMobile(true)}
                      >
                        Mobile
                      </button>
                      <button
                        aria-pressed={!mobile}
                        onClick={() => setMobile(false)}
                      >
                        Desktop
                      </button>
                    </div>
                  </div>
                  <div className="builder-preview-stage">
                    <PreviewFrame mobile={mobile}>
                      <Invitation key={result.theme} wedding={result} preview />
                    </PreviewFrame>
                  </div>
                </aside>
              </div>
            )}
          </div>
        )}
        <p className="form-status" role="status">
          {status}
        </p>
      </div>
    </section>
  );
}
