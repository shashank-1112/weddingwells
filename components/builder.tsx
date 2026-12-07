"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  LayoutDashboard,
  Save,
} from "lucide-react";
import { themes } from "@/lib/themes";
import { experienceDemo, suggestedEvents } from "@/lib/regions";
import { currency, plans, type PlanId } from "@/lib/plans";
import {
  builderSteps,
  coupleNames,
  demoWedding,
  draftKey,
  newWedding,
  slugFor,
  type Wedding,
} from "@/lib/wedding";
import { readLocal, saveLocal } from "@/lib/local";
import { firstInvalidStep, validateWedding } from "@/lib/validation";
import { Invitation } from "./invitation";
import { PreviewFrame } from "./preview-frame";
import {
  Area,
  EventEditor,
  Field,
  MediaEditor,
  StoryEditor,
  TextField,
  VisibilityEditor,
} from "./builder-fields";
import { Brand, DeviceToggle, Kicker, ThemeArtwork } from "./ui";

const copy = [
  [
    "Find your wedding theme",
    "Choose a design to start your invitation. You can switch themes whenever you like.",
  ],
  [
    "Tell us about the couple",
    "Introduce yourselves in a few words that sound like you.",
  ],
  [
    "Set the date & meet the families",
    "Add your wedding date, location and the names of the people hosting the celebration.",
  ],
  [
    "Plan the celebrations",
    "Give guests the time, place and dress code for each ceremony.",
  ],
  [
    "Tell your story",
    "Write a personal invitation and add the moments that brought you here.",
  ],
  [
    "Add your photographs & film",
    "Your first photo becomes the invitation cover. Uploaded files stay in this browser.",
  ],
  [
    "Make the design your own",
    "Tune colours, type, music and the sections guests will see.",
  ],
  ["Choose a package", "Compare the options and select your simulated order."],
  [
    "Review the invitation",
    "Explore your website the way guests will see it on their own screens.",
  ],
  [
    "Publish your wedding website",
    "Confirm your order in the demo checkout and create your local invitation link and QR code.",
  ],
];
const builderKey = "wedora:builder-step";

export function Builder({
  themeId,
  planId,
  initialStep,
  startFromSample = false,
}: {
  themeId?: string;
  planId?: string;
  initialStep?: string;
  startFromSample?: boolean;
}) {
  const router = useRouter();
  const [wedding, setWedding] = useState<Wedding>(() => newWedding(themeId));
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [ready, setReady] = useState(false);
  const [mobile, setMobile] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const previous = readLocal<Wedding | null>(draftKey, null);
    const saved = readLocal(builderKey, { step: 0, furthest: 0 });
    const chosenTheme = themes.some((theme) => theme.id === themeId)
      ? themeId
      : undefined;
    const chosenPlan = plans.some((plan) => plan.id === planId)
      ? (planId as PlanId)
      : undefined;
    const selectedStep = initialStep
      ? builderSteps.findIndex(
          (label) => label.toLowerCase() === initialStep.toLowerCase(),
        )
      : -1;
    const canChoosePackage =
      chosenPlan && previous && firstInvalidStep(previous) === undefined;
    const nextStep =
      selectedStep >= 0
        ? selectedStep
        : chosenTheme
          ? 0
          : canChoosePackage
            ? 7
            : saved.step;
    setWedding({
      ...(previous ?? (startFromSample ? demoWedding : newWedding())),
      ...(chosenTheme ? { theme: chosenTheme } : {}),
      ...(chosenPlan ? { plan: chosenPlan } : {}),
    });
    setStep(nextStep);
    setFurthest(Math.max(nextStep, saved.furthest));
    setShowPreview(nextStep === 8);
    setReady(true);
  }, [themeId, planId, initialStep, startFromSample]);

  useEffect(() => {
    if (!ready) return;
    const persist = () => saveLocal(draftKey, wedding);
    const timer = window.setTimeout(() => {
      if (!persist())
        setStatus(
          "Browser storage is full. Remove a media file to save changes.",
        );
      saveLocal(builderKey, { step, furthest });
    }, 300);
    window.addEventListener("pagehide", persist);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", persist);
    };
  }, [wedding, step, furthest, ready]);

  function patch(change: Partial<Wedding>) {
    setWedding((value) => ({ ...value, ...change }));
    setError("");
    setStatus("");
  }
  function go(next: number, validate = false) {
    if (validate) {
      const problem = validateWedding(wedding, step);
      if (problem) {
        setError(problem);
        return;
      }
    }
    const saved = saveLocal(draftKey, wedding);
    if (!saved) {
      setError(
        "Browser storage is full. Remove a media file before continuing.",
      );
      return;
    }
    saveLocal(builderKey, { step: next, furthest: Math.max(furthest, next) });
    setStep(next);
    setFurthest((value) => Math.max(next, value));
    setError("");
    setStatus("");
    setShowPreview(next === 8);
    requestAnimationFrame(() => titleRef.current?.focus());
  }
  function sample() {
    setWedding({ ...experienceDemo(wedding.theme), plan: wedding.plan });
    setStatus("Sample details loaded. Every field is editable.");
    setError("");
  }
  function checkout() {
    const invalid = firstInvalidStep(wedding);
    if (invalid !== undefined) {
      go(invalid);
      setError(validateWedding(wedding, invalid));
      return;
    }
    if (saveLocal(draftKey, wedding))
      router.push("/checkout?plan=" + wedding.plan);
    else
      setError("Browser storage is full. Remove a media file before checkout.");
  }

  const fields = [
    <div className="builder-themes" key="themes">
      {themes.map((theme) => (
        <button
          key={theme.id}
          type="button"
          aria-pressed={wedding.theme === theme.id}
          onClick={() => patch({ theme: theme.id })}
        >
          <ThemeArtwork theme={theme} />
          <span>
            <strong>{theme.name}</strong>
            <small>{theme.premium ? "Premium" : "Standard"}</small>
          </span>
          {wedding.theme === theme.id && (
            <i>
              <Check size={15} />
            </i>
          )}
        </button>
      ))}
    </div>,
    <div className="form-stack" key="couple">
      {(["bride", "groom"] as const).map((role) => (
        <div key={role} className="form-panel">
          <h3>{role === "bride" ? "The bride" : "The groom"}</h3>
          <TextField
            label="Full name"
            value={wedding[role].name}
            onChange={(name) => patch({ [role]: { ...wedding[role], name } })}
          />
          <Area
            label="A short introduction"
            value={wedding[role].bio}
            onChange={(bio) => patch({ [role]: { ...wedding[role], bio } })}
          />
        </div>
      ))}
    </div>,
    <div className="form-stack" key="family">
      <div className="form-grid">
        <TextField
          label="Wedding date"
          type="date"
          value={wedding.date}
          onChange={(date) => patch({ date })}
        />
        <TextField
          label="City or destination"
          value={wedding.city}
          onChange={(city) => patch({ city })}
        />
        <TextField
          label="Bride’s family"
          value={wedding.bride.family}
          onChange={(family) => patch({ bride: { ...wedding.bride, family } })}
        />
        <TextField
          label="Groom’s family"
          value={wedding.groom.family}
          onChange={(family) => patch({ groom: { ...wedding.groom, family } })}
        />
        <TextField
          label="Contact email"
          type="email"
          value={wedding.contact}
          onChange={(contact) => patch({ contact })}
        />
        <TextField
          label="Wedding hashtag"
          value={wedding.hashtag}
          onChange={(hashtag) => patch({ hashtag })}
        />
      </div>
      <Area
        label="Travel information"
        value={wedding.travel}
        onChange={(travel) => patch({ travel })}
      />
      <Area
        label="Accommodation information"
        value={wedding.stay}
        onChange={(stay) => patch({ stay })}
      />
    </div>,
    <div className="form-stack" key="events">
      {suggestedEvents(wedding.theme, wedding.date, wedding.city).length >
        0 && (
        <button
          type="button"
          className="btn outline"
          onClick={() => {
            const existing = new Set(wedding.events.map((event) => event.id));
            patch({
              events: [
                ...wedding.events,
                ...suggestedEvents(
                  wedding.theme,
                  wedding.date,
                  wedding.city,
                ).filter((event) => !existing.has(event.id)),
              ],
            });
          }}
        >
          Add regional ceremony suggestions
        </button>
      )}
      <EventEditor
        events={wedding.events}
        date={wedding.date}
        onChange={(events) => patch({ events })}
      />
    </div>,
    <div className="form-stack" key="story">
      <Area
        label="Personal invitation message"
        value={wedding.message}
        rows={4}
        onChange={(message) => patch({ message })}
      />
      <StoryEditor
        story={wedding.story}
        onChange={(story) => patch({ story })}
      />
    </div>,
    <MediaEditor
      key="media"
      media={wedding.media}
      onChange={(media) => patch({ media })}
    />,
    <div className="form-stack" key="design">
      <div className="form-grid">
        <Field label="Accent colour">
          <div className="color-row">
            <input
              type="color"
              aria-label="Accent colour"
              value={
                wedding.accent ||
                themes.find((theme) => theme.id === wedding.theme)?.accent ||
                "#773f55"
              }
              onChange={(e) => patch({ accent: e.target.value })}
            />
            <button
              type="button"
              className="text-link"
              onClick={() => patch({ accent: "" })}
            >
              Use theme colour
            </button>
          </div>
        </Field>
        <Field label="Heading typography">
          <select
            value={wedding.font}
            onChange={(e) => patch({ font: e.target.value as Wedding["font"] })}
          >
            <option value="theme">Theme typography</option>
            <option value="serif">Editorial serif</option>
            <option value="modern">Modern sans-serif</option>
            <option value="classic">Classic serif</option>
          </select>
        </Field>
      </div>
      <Field label="Background music">
        <select
          value={wedding.music}
          onChange={(e) => patch({ music: e.target.value as Wedding["music"] })}
        >
          <option value="none">No background music</option>
          <option value="nocturne">
            Wedding Nocturne · original instrumental
          </option>
        </select>
      </Field>
      {wedding.music === "nocturne" && (
        <audio controls preload="none" src="/assets/nocturne.mp3" />
      )}
      <VisibilityEditor
        wedding={wedding}
        onChange={(visible) => patch({ visible })}
      />
    </div>,
    <div className="builder-plans" key="plans">
      {plans
        .filter((plan) => plan.id !== "bespoke")
        .map((plan) => (
          <button
            className="package-option"
            type="button"
            aria-pressed={wedding.plan === plan.id}
            onClick={() => patch({ plan: plan.id })}
            key={plan.id}
          >
            <span>
              <strong>{plan.name}</strong>
              <small>{plan.note}</small>
            </span>
            <span>{currency(plan.price)}</span>
          </button>
        ))}
      <Link href="/pricing" target="_blank" className="text-link">
        Full package comparison <ArrowRight size={16} />
      </Link>
    </div>,
    <div className="form-stack" key="preview">
      <div className="form-panel">
        <h3>{coupleNames(wedding)}</h3>
        <p>
          Try the opening envelope, page links and guest forms in the full
          preview.
        </p>
        <Link
          className="btn outline"
          href="/preview"
          target="_blank"
          onClick={() => {
            saveLocal(draftKey, wedding);
          }}
        >
          <Eye size={17} /> Open full draft preview
        </Link>
      </div>
    </div>,
    <div className="form-stack" key="publish">
      <div className="form-panel">
        <h3>Your invitation address</h3>
        <code className="slug-preview">/invite/{slugFor(wedding)}</code>
        <p>
          Publishing saves a copy of the invitation in this browser. It also
          creates a QR code and opens the couple dashboard.
        </p>
      </div>
    </div>,
  ];

  return (
    <>
      <header className="studio-header">
        <div className="wrap">
          <Brand />
          <Link
            href="/dashboard"
            className="text-link"
            onClick={() => {
              if (ready) saveLocal(draftKey, wedding);
            }}
          >
            <LayoutDashboard size={17} /> <span>Dashboard</span>
          </Link>
          <Link
            href="/editor"
            className="text-link builder-editor-link"
            onClick={(event) => {
              if (ready && !saveLocal(draftKey, wedding))
                event.preventDefault();
            }}
          >
            Visual editor
          </Link>
          <button
            className="btn outline"
            type="button"
            disabled={!ready}
            onClick={() => {
              const saved =
                saveLocal(draftKey, wedding) &&
                saveLocal(builderKey, { step, furthest });
              setStatus(
                saved
                  ? "Draft saved in this browser."
                  : "Browser storage is full. Remove a media file before saving.",
              );
            }}
          >
            <Save size={17} /> Save draft
          </button>
        </div>
      </header>
      <main id="main" className="studio-page">
        <div className="wrap studio-progress">
          <div>
            <Kicker>Wedding website studio</Kicker>
            <span>
              Step {step + 1} of {builderSteps.length}
            </span>
          </div>
          <progress
            aria-label="Builder progress"
            value={step + 1}
            max={builderSteps.length}
          />
          <ol aria-label="Builder steps">
            {builderSteps.map((label, index) => (
              <li key={label}>
                <button
                  disabled={!ready || index > furthest}
                  type="button"
                  aria-current={step === index ? "step" : undefined}
                  onClick={() => go(index)}
                >
                  <span>{index < step ? <Check size={14} /> : index + 1}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div
          className={
            "wrap builder-layout" + (showPreview ? " show-preview" : "")
          }
        >
          <section className="builder-form">
            <div className="builder-intro">
              <h1 tabIndex={-1} ref={titleRef}>
                {copy[step][0]}
              </h1>
              <p>{copy[step][1]}</p>
              {step === 0 && !wedding.bride.name && !wedding.groom.name && (
                <button className="text-link" type="button" onClick={sample}>
                  Start with sample wedding details <ArrowRight size={15} />
                </button>
              )}
            </div>
            {!ready ? <p role="status">Loading your draft…</p> : fields[step]}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="builder-footer">
              <button
                className="btn outline"
                type="button"
                disabled={!step || !ready}
                onClick={() => go(step - 1)}
              >
                <ArrowLeft size={17} /> Previous
              </button>
              <button
                className="btn primary"
                type="button"
                disabled={!ready}
                onClick={() => (step === 9 ? checkout() : go(step + 1, true))}
              >
                {step === 9 ? "Go to checkout" : "Next"}
                <ArrowRight size={17} />
              </button>
            </div>
            <p className="form-status" role="status">
              {status}
            </p>
          </section>
          <aside className="builder-preview" aria-label="Live preview">
            <div className="preview-toolbar">
              <strong>Live preview</strong>
              <DeviceToggle mobile={mobile} onChange={setMobile} />
            </div>
            <div className="builder-preview-stage">
              <PreviewFrame mobile={mobile}>
                <Invitation key={wedding.theme} wedding={wedding} preview />
              </PreviewFrame>
            </div>
          </aside>
          <button
            className="btn outline preview-mobile-toggle"
            type="button"
            aria-expanded={showPreview}
            onClick={() => setShowPreview(!showPreview)}
          >
            <Eye size={17} />
            {showPreview ? "Hide live preview" : "Show live preview"}
          </button>
        </div>
      </main>
    </>
  );
}
