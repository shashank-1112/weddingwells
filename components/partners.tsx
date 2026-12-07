"use client";
import Link from "next/link";
import { PartnerPricing } from "./partner-marketing";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle,
  Download,
  Eye,
  Film,
  Images,
  LayoutGrid,
  Palette,
  Send,
  Settings,
  Wallet,
  WandSparkles,
} from "lucide-react";
import {
  currency,
  commissionRate,
  getPlan,
  plans,
  type PlanId,
} from "@/lib/plans";
import {
  coupleNames,
  demoWedding,
  id,
  newWedding,
  slugFor,
  type Wedding,
} from "@/lib/wedding";
import {
  noClients,
  partnerCategories,
  partnerClientKey,
  partnerCommission,
  partnerDefaults,
  partnerPreview,
  partnerProfileKey,
  type PartnerClient,
  type PartnerProfile,
} from "@/lib/partners";
import { getTheme, themes } from "@/lib/themes";
import { suggestedEvents } from "@/lib/regions";
import { downloadFile, readLocal, saveLocal, useLocal } from "@/lib/local";
import { saveMedia } from "@/lib/media";
import { Area, Field, MediaEditor, TextField } from "./builder-fields";
import { Invitation } from "./invitation";
import { PreviewFrame } from "./preview-frame";
import { Brand, Kicker, Modal, Photo, SharePanel, ThemeArtwork } from "./ui";

const partnerTabs = [
  ["overview", "Studio overview", LayoutGrid],
  ["clients", "Client weddings", Camera],
  ["earnings", "Orders & earnings", Wallet],
  ["profile", "Studio profile", Settings],
  ["marketing", "Pricing & materials", Images],
] as const;
const sampleCreated = "2026-11-16T12:00:00Z";
const sampleClients: PartnerClient[] = [
  {
    id: "studio-demo",
    slug: "aarav-ananya-studio",
    name: "Ananya Mehta",
    email: "ananya@example.com",
    created: sampleCreated,
    wedding: { ...demoWedding, theme: "wedding-editorial" },
    state: "Awaiting approval",
    notes: "The couple prefers an editorial layout and a warm neutral palette.",
    referredBy: "Mumbai editorial shoot",
  },
  {
    id: "studio-demo-2",
    slug: "priya-and-rohan-studio",
    name: "Priya Shah",
    email: "priya@example.com",
    created: sampleCreated,
    wedding: {
      ...demoWedding,
      bride: { ...demoWedding.bride, name: "Priya Shah" },
      groom: { ...demoWedding.groom, name: "Rohan Kapoor" },
      plan: "royal",
    },
    state: "Published",
    notes: "Approved after the cover photograph was changed.",
    referredBy: "City Palace referral",
    order: "WW-STUDIO02",
    price: 4999,
    published: {
      ...demoWedding,
      bride: { ...demoWedding.bride, name: "Priya Shah" },
      groom: { ...demoWedding.groom, name: "Rohan Kapoor" },
      plan: "royal",
    },
  },
];

function editClient(existing: PartnerClient | undefined, form: FormData) {
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const previous = existing?.wedding ?? newWedding();
  const theme = field("theme");
  const date = field("date");
  const venue = field("venue");
  const city = field("city");
  const addedEvents = suggestedEvents(theme, date, venue);
  const events = previous.events.length
    ? previous.events.map((event) =>
        event.id === "studio-wedding"
          ? { ...event, date, venue, time: field("time") }
          : event,
      )
    : addedEvents.length
      ? addedEvents
      : [
          {
            id: "studio-wedding",
            name: "Wedding",
            date,
            time: field("time"),
            venue,
            dress: "Festive attire",
            detail: "Join us for the wedding ceremony and celebrations.",
          },
        ];
  const wedding: Wedding = {
    ...previous,
    theme,
    date,
    city,
    bride: { ...previous.bride, name: field("bride") },
    groom: { ...previous.groom, name: field("groom") },
    events,
    contact: field("email"),
    message: field("message"),
    plan: field("plan") as PlanId,
  };
  const key = existing?.id ?? id().slice(0, 12);
  return {
    id: key,
    slug: existing?.slug ?? slugFor(wedding) + "-" + key.slice(0, 6),
    name: field("contact"),
    email: field("email"),
    created: existing?.created ?? new Date().toISOString(),
    wedding,
    state: "Draft",
    notes: field("notes"),
    referredBy: field("referral"),
    published: existing?.published,
    order: existing?.order,
    price: existing?.price,
  } satisfies PartnerClient;
}

function ClientDetails({
  client,
  onSave,
}: {
  client?: PartnerClient;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [theme, setTheme] = useState(
    client?.wedding.theme ?? "cinematic-luxury",
  );
  const wedding = client?.wedding;
  return (
    <form className="form-stack" onSubmit={onSave}>
      <div className="form-grid">
        <Field label="Bride’s name">
          <input name="bride" required defaultValue={wedding?.bride.name} />
        </Field>
        <Field label="Groom’s name">
          <input name="groom" required defaultValue={wedding?.groom.name} />
        </Field>
        <Field label="Client contact name">
          <input name="contact" required defaultValue={client?.name} />
        </Field>
        <Field label="Client email">
          <input
            name="email"
            type="email"
            required
            defaultValue={client?.email}
          />
        </Field>
        <Field label="Wedding date">
          <input
            name="date"
            type="date"
            required
            defaultValue={wedding?.date}
          />
        </Field>
        <Field label="Wedding time">
          <input
            name="time"
            type="time"
            required
            defaultValue={wedding?.events[0]?.time ?? "17:00"}
          />
        </Field>
        <Field label="Venue">
          <input
            name="venue"
            required
            defaultValue={wedding?.events[0]?.venue}
          />
        </Field>
        <Field label="City">
          <input name="city" required defaultValue={wedding?.city} />
        </Field>
        <Field label="Storytelling experience">
          <select
            name="theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            {themes.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Package">
          <select name="plan" defaultValue={wedding?.plan ?? "signature"}>
            {plans
              .filter((item) => item.id !== "bespoke")
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        </Field>
      </div>
      <div className="partner-theme-thumbnail">
        <ThemeArtwork theme={getTheme(theme)} />
      </div>
      <Field label="Invitation message">
        <textarea
          name="message"
          rows={3}
          maxLength={900}
          defaultValue={wedding?.message}
        />
      </Field>
      <div className="form-grid">
        <Field label="Referral source">
          <input
            name="referral"
            maxLength={80}
            defaultValue={client?.referredBy}
          />
        </Field>
        <Field label="Studio notes or requested revisions">
          <textarea
            name="notes"
            rows={2}
            maxLength={800}
            defaultValue={client?.notes}
          />
        </Field>
      </div>
      <button className="btn primary">
        {client ? "Save client revisions" : "Create client wedding"}{" "}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

export function PartnerDashboard({
  initialTab,
  initialClient,
}: {
  initialTab?: string;
  initialClient?: string;
}) {
  const { value: clients, ready } = useLocal(partnerClientKey, noClients);
  const { value: profile } = useLocal(partnerProfileKey, partnerDefaults);
  const [tab, setTab] = useState(initialTab ?? "overview");
  const [current, setCurrent] = useState(initialClient ?? "");
  const [details, setDetails] = useState<PartnerClient | null>();
  const [share, setShare] = useState<PartnerClient>();
  const [mobile, setMobile] = useState(true);
  const [status, setStatus] = useState("");
  const [renaming, setRenaming] = useState<PartnerProfile>();
  const client = clients.find((item) => item.id === current);
  const orders = clients.filter((item) => item.order);
  const earned = orders.reduce((sum, item) => sum + partnerCommission(item), 0);
  const revenue = orders.reduce((sum, item) => sum + (item.price ?? 0), 0);
  const referrals = clients.filter((item) => item.referredBy.trim());
  useEffect(() => {
    if (
      ready &&
      !clients.length &&
      !readLocal<PartnerClient[] | null>(partnerClientKey, null)
    )
      saveLocal(partnerClientKey, sampleClients);
  }, [ready, clients]);

  function store(rows: PartnerClient[], message: string) {
    const ok = saveLocal(partnerClientKey, rows);
    setStatus(ok ? message : "Changes could not be saved in this browser.");
    return ok;
  }
  function update(next: PartnerClient, message: string) {
    return store(
      readLocal(partnerClientKey, clients).map((item) =>
        item.id === next.id ? next : item,
      ),
      message,
    );
  }
  function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = editClient(
      details ?? undefined,
      new FormData(event.currentTarget),
    );
    if (
      !next.wedding.bride.name ||
      !next.wedding.groom.name ||
      !next.wedding.events[0]?.venue
    ) {
      setStatus("Enter both names and a wedding venue.");
      return;
    }
    const rows = readLocal(partnerClientKey, clients);
    if (
      store(
        details
          ? rows.map((item) => (item.id === next.id ? next : item))
          : [next, ...rows],
        details
          ? "Client revisions saved."
          : "Client created. Upload photographs to prepare the preview.",
      )
    ) {
      setDetails(undefined);
      setCurrent(next.id);
      setTab("clients");
    }
  }
  async function storeLogo(file?: File) {
    if (!file) return;
    try {
      if (!file.type.startsWith("image/"))
        throw new Error("Choose a photograph or image.");
      const { src } = await saveMedia(file, "partner-profile");
      setRenaming({ ...(renaming ?? profile), logo: src });
      setStatus("Logo ready. Save the profile to apply it.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Logo could not be uploaded.",
      );
    }
  }

  return (
    <>
      <header className="studio-header">
        <div className="wrap">
          <Brand />
          <p className="dashboard-header-label">Partner studio</p>
          <Link className="btn outline" href="/partners">
            Partner programme
          </Link>
        </div>
      </header>
      <main id="main" className="dash-page">
        <div className="wrap dash-layout">
          <aside className="dash-sidebar">
            <Kicker>Partner workspace</Kicker>
            <nav aria-label="Partner dashboard sections">
              {partnerTabs.map(([value, label, Icon]) => (
                <button
                  className="partner-nav-button"
                  key={value}
                  aria-current={tab === value ? "page" : undefined}
                  onClick={() => {
                    setTab(value);
                    setStatus("");
                  }}
                >
                  <Icon size={17} />
                  {label}
                </button>
              ))}
            </nav>
          </aside>
          <div className="dash-main">
            <div className="dash-head">
              <div>
                <Kicker>{profile.studio}</Kicker>
                <h1>
                  {partnerTabs.find(([key]) => key === tab)?.[1] ??
                    "Studio overview"}
                </h1>
              </div>
              <button className="btn primary" onClick={() => setDetails(null)}>
                Add new couple <ArrowRight size={16} />
              </button>
            </div>
            {tab === "overview" && (
              <>
                <section className="dash-panel partner-overview">
                  <div>
                    <Kicker>{profile.category}</Kicker>
                    <h2>From the shoot to the story.</h2>
                    <p>
                      Prepare a client preview, request approval and track your
                      published weddings.
                    </p>
                    <button
                      className="btn primary"
                      onClick={() => setTab("clients")}
                    >
                      Open client weddings <ArrowRight size={16} />
                    </button>
                  </div>
                  {profile.logo && (
                    <div className="studio-logo">
                      <Photo
                        src={profile.logo}
                        alt={profile.studio + " logo"}
                        style={{ objectFit: "contain" }}
                      />
                    </div>
                  )}
                </section>
                <div className="stats-grid">
                  {[
                    ["Client weddings", clients.length],
                    [
                      "Awaiting approval",
                      clients.filter(
                        (item) => item.state === "Awaiting approval",
                      ).length,
                    ],
                    ["Published", orders.length],
                    ["Demo commission", currency(earned)],
                  ].map(([label, value]) => (
                    <article key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </article>
                  ))}
                </div>
                <section className="dash-panel">
                  <h2>Recent client activity</h2>
                  {clients.slice(0, 4).map((item) => (
                    <article className="dash-list-row" key={item.id}>
                      <Camera size={19} />
                      <div>
                        <h3>{coupleNames(item.wedding)}</h3>
                        <p>
                          {item.state} · {getTheme(item.wedding.theme).name}
                        </p>
                      </div>
                      <button
                        className="text-link"
                        onClick={() => {
                          setCurrent(item.id);
                          setTab("clients");
                        }}
                      >
                        Open <ArrowRight size={16} />
                      </button>
                    </article>
                  ))}
                </section>
              </>
            )}
            {tab === "clients" && (
              <div className="form-stack">
                <section className="dash-panel">
                  <h2>Your clients</h2>
                  {!clients.length && (
                    <p className="form-empty">
                      Add a couple to start the photographer-to-website
                      workflow.
                    </p>
                  )}
                  {clients.map((item) => (
                    <article className="dash-list-row" key={item.id}>
                      <Camera size={19} />
                      <div>
                        <h3>{coupleNames(item.wedding)}</h3>
                        <p>
                          {item.state} · {item.email}
                        </p>
                      </div>
                      <button
                        className="btn outline"
                        aria-pressed={current === item.id}
                        onClick={() => setCurrent(item.id)}
                      >
                        Open client
                      </button>
                    </article>
                  ))}
                </section>
                {client && (
                  <>
                    <section className="dash-panel form-stack">
                      <div className="dash-panel-head">
                        <div>
                          <Kicker>{client.state}</Kicker>
                          <h2>{coupleNames(client.wedding)}</h2>
                          <p>
                            {getTheme(client.wedding.theme).name} ·{" "}
                            {getPlan(client.wedding.plan).name}
                          </p>
                        </div>
                        <button
                          className="btn outline"
                          onClick={() => setDetails(client)}
                        >
                          <Palette size={16} /> Edit client details
                        </button>
                      </div>
                      {client.notes && (
                        <p className="workflow-note">{client.notes}</p>
                      )}
                      <div className="button-row">
                        <Link
                          className="btn outline"
                          href={partnerPreview(client)}
                        >
                          <Eye size={17} /> Live client preview
                        </Link>
                        <Link
                          className="btn outline"
                          href={"/story-director?client=" + client.id}
                        >
                          <WandSparkles size={17} /> Story Director
                        </Link>
                      </div>
                      <h3>Client photographs & footage</h3>
                      <MediaEditor
                        scope={client.id}
                        multipleVideos
                        media={client.wedding.media}
                        onChange={(media) =>
                          update(
                            {
                              ...client,
                              wedding: { ...client.wedding, media },
                              state: "Draft",
                            },
                            "Client media saved.",
                          )
                        }
                      />
                      <div className="button-row">
                        <button
                          className="btn primary"
                          onClick={() => {
                            if (
                              update(
                                { ...client, state: "Awaiting approval" },
                                "Client preview is ready for review.",
                              )
                            )
                              setShare(client);
                          }}
                        >
                          <Send size={16} /> Share for client approval
                        </button>
                        <button
                          className="btn outline"
                          disabled={
                            client.state !== "Approved" &&
                            client.state !== "Published"
                          }
                          onClick={() =>
                            update(
                              {
                                ...client,
                                state: "Published",
                                published: client.wedding,
                                order:
                                  client.order ??
                                  "WW-" + id().slice(0, 8).toUpperCase(),
                                price: getPlan(client.wedding.plan).price,
                              },
                              "Client experience published locally. Commission recorded.",
                            )
                          }
                        >
                          <CheckCircle size={16} /> Simulate publication
                        </button>
                        {client.published && (
                          <Link
                            className="text-link"
                            href={"/invite/" + client.slug}
                          >
                            Open published website <ArrowRight size={16} />
                          </Link>
                        )}
                      </div>
                    </section>
                    <section className="dash-panel">
                      <div className="preview-toolbar">
                        <strong>Live preview</strong>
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
                          <Invitation wedding={client.wedding} preview />
                        </PreviewFrame>
                      </div>
                    </section>
                  </>
                )}
              </div>
            )}
            {tab === "earnings" && (
              <>
                <div className="stats-grid">
                  {[
                    ["Published revenue", currency(revenue)],
                    ["Total commission", currency(earned)],
                    ["Referral records", referrals.length],
                    ["Commission rate", "25%"],
                  ].map(([label, value]) => (
                    <article key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </article>
                  ))}
                </div>
                <section className="dash-panel">
                  <h2>Order & referral tracking</h2>
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Client</th>
                          <th>Order</th>
                          <th>Referral</th>
                          <th>Status</th>
                          <th>Commission</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clients.map((item) => (
                          <tr key={item.id}>
                            <th>{coupleNames(item.wedding)}</th>
                            <td>{item.order ?? "—"}</td>
                            <td>{item.referredBy || "Direct"}</td>
                            <td>{item.state}</td>
                            <td>
                              {item.order
                                ? currency(partnerCommission(item))
                                : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
                <section className="dash-panel">
                  <h2>Payout history</h2>
                  <p>Illustrative payouts from a previous demo cycle.</p>
                  <div className="dash-list-row">
                    <Wallet size={20} />
                    <div>
                      <h3>November demo payout</h3>
                      <p>Completed in the simulation · {currency(1250)}</p>
                    </div>
                  </div>
                  <div className="dash-list-row">
                    <Wallet size={20} />
                    <div>
                      <h3>Current commission</h3>
                      <p>Pending in this simulation · {currency(earned)}</p>
                    </div>
                  </div>
                </section>
              </>
            )}
            {tab === "profile" && (
              <section className="dash-panel form-stack">
                <h2>Studio branding</h2>
                <p>
                  These details appear in the client review. White-label
                  settings take effect in that preview.
                </p>
                <TextField
                  label="Studio name"
                  value={(renaming ?? profile).studio}
                  onChange={(studio) =>
                    setRenaming({ ...(renaming ?? profile), studio })
                  }
                />
                <Field label="Business category">
                  <select
                    value={(renaming ?? profile).category}
                    onChange={(e) =>
                      setRenaming({
                        ...(renaming ?? profile),
                        category: e.target.value,
                      })
                    }
                  >
                    {partnerCategories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </Field>
                <div className="form-grid">
                  <TextField
                    label="Studio email"
                    type="email"
                    value={(renaming ?? profile).email}
                    onChange={(email) =>
                      setRenaming({ ...(renaming ?? profile), email })
                    }
                  />
                  <TextField
                    label="Studio phone"
                    value={(renaming ?? profile).phone}
                    onChange={(phone) =>
                      setRenaming({ ...(renaming ?? profile), phone })
                    }
                  />
                </div>
                <Field label="Studio logo">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => {
                      void storeLogo(e.target.files?.[0]);
                    }}
                  />
                </Field>
                {(renaming ?? profile).logo && (
                  <div className="studio-logo">
                    <Photo
                      src={(renaming ?? profile).logo}
                      alt="Studio logo preview"
                      style={{ objectFit: "contain" }}
                    />
                  </div>
                )}
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={(renaming ?? profile).whiteLabel}
                    onChange={(e) =>
                      setRenaming({
                        ...(renaming ?? profile),
                        whiteLabel: e.target.checked,
                      })
                    }
                  />{" "}
                  <span>Use studio branding in client review</span>
                </label>
                <button
                  className="btn primary"
                  onClick={() => {
                    const next = renaming ?? profile;
                    setStatus(
                      next.studio.trim() && saveLocal(partnerProfileKey, next)
                        ? "Studio profile saved."
                        : "Enter a studio name and try again.",
                    );
                  }}
                >
                  Save studio profile
                </button>
              </section>
            )}
            {tab === "marketing" && (
              <>
                <section className="dash-panel">
                  <PartnerPricing />
                </section>
                <section className="dash-panel form-stack">
                  <h2>Studio marketing kit</h2>
                  <p>
                    Download portfolio copy and a client handout with your
                    studio details.
                  </p>
                  <button
                    className="btn outline"
                    onClick={() =>
                      downloadFile(
                        "weddingwells-partner-handout.txt",
                        profile.studio +
                          "\nYour wedding. Your love story. Your own digital world.\n\nA personal website for your pre-wedding story, ceremonies and memories.\n\nContact " +
                          profile.email +
                          (profile.phone ? " · " + profile.phone : ""),
                        "text/plain;charset=utf-8",
                      )
                    }
                  >
                    <Download size={17} /> Download client handout
                  </button>
                  <button
                    className="btn outline"
                    onClick={() =>
                      downloadFile(
                        "weddingwells-studio-social-copy.txt",
                        "From the shoot to the story. " +
                          profile.studio +
                          " now offers personalised wedding experiences, from cinematic films to editorial wedding issues.\n\nEnquiries: " +
                          profile.email,
                        "text/plain;charset=utf-8",
                      )
                    }
                  >
                    <Download size={17} /> Download social copy
                  </button>
                </section>
              </>
            )}
            <p className="form-status" role="status">
              {status}
            </p>
          </div>
        </div>
      </main>
      {details !== undefined && (
        <Modal
          title={details ? "Edit client wedding" : "Add a new couple"}
          onClose={() => setDetails(undefined)}
        >
          <ClientDetails client={details ?? undefined} onSave={saveDetails} />
          {status && <p role="status">{status}</p>}
        </Modal>
      )}
      {share && (
        <Modal
          title="Share for client approval"
          onClose={() => setShare(undefined)}
        >
          <p>
            Client previews open in the browser where the project was saved.
          </p>
          <SharePanel
            path={partnerPreview(share)}
            title={
              "Review your wedding experience · " + coupleNames(share.wedding)
            }
          />
        </Modal>
      )}
    </>
  );
}

export function ClientReview({ clientId }: { clientId: string }) {
  const { value: clients, ready } = useLocal(partnerClientKey, noClients);
  const { value: profile } = useLocal(partnerProfileKey, partnerDefaults);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");
  const client = clients.find((item) => item.id === clientId);
  function respond(response: "Approved" | "Revisions requested") {
    if (!client) return;
    if (response === "Revisions requested" && !notes.trim()) {
      setStatus("Describe the revisions before sending your feedback.");
      return;
    }
    const stored = readLocal(partnerClientKey, clients);
    setStatus(
      saveLocal(
        partnerClientKey,
        stored.map((item) =>
          item.id === client.id
            ? { ...item, state: response, notes: notes.trim() || item.notes }
            : item,
        ),
      )
        ? "Your response was saved for the studio."
        : "Your response could not be saved.",
    );
  }
  if (!client)
    return (
      <main id="main" className="route-message">
        <Brand />
        <h1>
          {ready ? "Client preview unavailable" : "Opening the client preview…"}
        </h1>
        <p>Preview links use the client record saved in this browser.</p>
        <Link href="/partners/dashboard" className="btn primary">
          Open partner studio
        </Link>
      </main>
    );
  return (
    <main id="main">
      <section className="page-intro client-review">
        <div className="wrap">
          <Link
            className="text-link"
            href={"/partners/dashboard?tab=clients&client=" + client.id}
          >
            <ArrowLeft size={16} /> Studio workspace
          </Link>
          <div className="client-brand">
            {profile.whiteLabel && profile.logo && (
              <div className="studio-logo">
                <Photo
                  src={profile.logo}
                  alt={profile.studio + " logo"}
                  style={{ objectFit: "contain" }}
                />
              </div>
            )}
            <div>
              <Kicker>
                {profile.whiteLabel
                  ? profile.studio
                  : "WeddingWells client preview"}
              </Kicker>
              <h1>{coupleNames(client.wedding)}</h1>
              <p>
                {client.state} · {getTheme(client.wedding.theme).name}
              </p>
              {profile.whiteLabel && (
                <p>
                  {profile.email} {profile.phone}
                </p>
              )}
            </div>
          </div>
          <div className="form-stack review-controls">
            <Area
              label="Notes for the studio"
              value={notes}
              onChange={setNotes}
            />
            <div className="button-row">
              <button
                className="btn primary"
                onClick={() => respond("Approved")}
              >
                <CheckCircle size={17} /> Approve preview
              </button>
              <button
                className="btn outline"
                onClick={() => respond("Revisions requested")}
              >
                Request revisions
              </button>
            </div>
            <p className="form-status" role="status">
              {status}
            </p>
          </div>
        </div>
      </section>
      <Invitation
        wedding={client.wedding}
        test
        hideBrand={profile.whiteLabel}
      />
    </main>
  );
}
