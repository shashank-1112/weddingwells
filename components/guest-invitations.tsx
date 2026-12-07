"use client";
import { useState, type FormEvent } from "react";
import { ArrowRight, Download, Mail, Printer, Upload } from "lucide-react";
import { guestCsv, guestColumns, guestPath, importGuests } from "@/lib/guests";
import { downloadFile, saveLocal } from "@/lib/local";
import {
  coupleNames,
  dateLabel,
  guestStoreKey,
  id,
  type Guest,
  type Wedding,
} from "@/lib/wedding";
import { getTheme } from "@/lib/themes";
import { Field } from "./builder-fields";
import { Modal, SharePanel } from "./ui";

function InviteCard({ guest, wedding }: { guest: Guest; wedding: Wedding }) {
  const theme = getTheme(wedding.theme);
  const events = wedding.events.filter(
    (event) => !guest.access || guest.access.includes(event.id),
  );
  const accent = wedding.accent || theme.accent;
  const escape = (value: string) =>
    value.replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char] ?? char,
    );
  const colours = [
    wedding.design?.background || theme.bg,
    theme.ink,
    accent,
  ].map((colour, index) =>
    /^#[0-9a-f]{6}$/i.test(colour)
      ? colour
      : [theme.bg, theme.ink, theme.accent][index],
  );
  const typography =
    wedding.font === "modern" || theme.motif === "lines"
      ? "Arial,sans-serif"
      : "Georgia,serif";
  const cardContent = (
    <>
      <p className="eyebrow">{theme.intro}</p>
      <h3>{coupleNames(wedding)}</h3>
      <p>{guest.greeting || "Dear " + guest.name}</p>
      <p>
        {dateLabel(wedding.date)} · {wedding.city}
      </p>
      <ul>
        {events.map((event) => (
          <li key={event.id}>
            {event.name} · {event.venue}
          </li>
        ))}
      </ul>
    </>
  );
  function downloadCard() {
    const eventList = events
      .map(
        (event) => "<li>" + escape(event.name + " · " + event.venue) + "</li>",
      )
      .join("");
    const content =
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' +
      escape(coupleNames(wedding)) +
      "</title><style>body{margin:0;padding:2rem;background:" +
      colours[0] +
      ";color:" +
      colours[1] +
      ";font:17px/1.65 " +
      typography +
      "} main{border:double 4px " +
      colours[2] +
      ";max-width:32rem;margin:0 auto;padding:2rem;text-align:center}h1{font-weight:400;font-size:3rem;line-height:1.1}ul{list-style:none;padding:0}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><main><p>" +
      escape(theme.intro) +
      "</p><h1>" +
      escape(coupleNames(wedding)) +
      "</h1><p>" +
      escape(guest.greeting || "Dear " + guest.name) +
      "</p><p>" +
      escape(dateLabel(wedding.date) + " · " + wedding.city) +
      "</p><ul>" +
      eventList +
      "</ul></main></html>";
    downloadFile(
      "weddingwells-invitation.html",
      content,
      "text/html;charset=utf-8",
    );
  }
  return (
    <>
      <article
        className="print-invite"
        style={{
          background: colours[0],
          color: colours[1],
          borderColor: colours[2],
          fontFamily: typography,
        }}
      >
        {cardContent}
      </article>
      <div className="button-row">
        <button className="btn outline" onClick={downloadCard}>
          <Download size={16} /> Download printable card
        </button>
        <button className="btn outline" onClick={() => window.print()}>
          <Printer size={16} /> Print card
        </button>
      </div>
    </>
  );
}
export function InvitationManager({
  slug,
  wedding,
  guests,
}: {
  slug: string;
  wedding: Wedding;
  guests: Guest[];
}) {
  const [form, setForm] = useState<Guest | null>();
  const [share, setShare] = useState<Guest>();
  const [filter, setFilter] = useState("");
  const [side, setSide] = useState("");
  const [status, setStatus] = useState("");
  const groups = Array.from(
    new Set(guests.map((guest) => guest.group).filter(Boolean)),
  );
  const show = guests.filter(
    (guest) =>
      (!filter || guest.group === filter) &&
      (!side || (guest.side ?? "Both") === side),
  );
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const email = value("email").toLowerCase();
    if (
      !value("name") ||
      guests.some(
        (row) => row.id !== form?.id && row.email.toLowerCase() === email,
      )
    ) {
      setStatus("Enter a guest name and a unique email address.");
      return;
    }
    const invited = Number(value("party"));
    const row: Guest = {
      ...form,
      id: form?.id ?? id(),
      token: form?.token ?? id(),
      name: value("name"),
      email,
      invited,
      party:
        form?.status === "Confirmed" ? Math.min(form.party, invited) : invited,
      group: value("group"),
      side: value("side") as Guest["side"],
      greeting: value("greeting"),
      access: data.getAll("access").map(String),
      status: form?.status ?? "Awaiting",
      events: (form?.events ?? []).filter((eventId) =>
        data.getAll("access").includes(eventId),
      ),
    };
    if (
      saveLocal(guestStoreKey(slug), [
        ...guests.filter((guest) => guest.id !== row.id),
        row,
      ])
    ) {
      setStatus("Invitation saved locally.");
      setForm(undefined);
    } else setStatus("Could not save the invitation.");
  }
  async function importFile(file: File) {
    try {
      if (file.size > 1024 * 1024) throw new Error("Choose a CSV under 1 MB.");
      const result = importGuests(
        await file.text(),
        guests,
        wedding.events.map((event) => event.id),
      );
      if (!saveLocal(guestStoreKey(slug), result.guests))
        throw new Error("Could not save guest records.");
      setStatus(
        result.count +
          " guest records imported. " +
          result.skipped +
          " invalid rows skipped.",
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Could not read the guest file.",
      );
    }
  }
  return (
    <section className="dash-panel form-stack">
      <div className="dash-panel-head">
        <div>
          <h2>Personal invitations</h2>
          <p>
            Assign ceremonies, make family invitations, and share a guest’s own
            link.
          </p>
        </div>
        <button
          className="btn primary"
          onClick={() => {
            setStatus("");
            setForm(null);
          }}
        >
          <Mail size={17} /> New invitation
        </button>
      </div>
      <p className="workflow-note">
        Assigned events and greeting follow the link inside this browser. Event
        filtering is a demo, and anyone with this browser’s data can access it.
      </p>
      <div className="stats-grid">
        <article>
          <span>Guest groups</span>
          <strong>{groups.length}</strong>
        </article>
        <article>
          <span>Personal links</span>
          <strong>{guests.filter((guest) => guest.token).length}</strong>
        </article>
        <article>
          <span>Link opens in this browser</span>
          <strong>
            {guests.reduce((sum, guest) => sum + (guest.opens ?? 0), 0)}
          </strong>
        </article>
      </div>
      <div className="form-grid">
        <Field label="Guest group">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All groups</option>
            {groups.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </Field>
        <Field label="Family side">
          <select value={side} onChange={(e) => setSide(e.target.value)}>
            <option value="">All sides</option>
            <option>Bride</option>
            <option>Groom</option>
            <option>Both</option>
          </select>
        </Field>
      </div>
      <div className="button-row">
        <label className="btn outline upload-csv">
          <Upload size={17} /> Import CSV
          <input
            aria-label="Import guest CSV"
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              if (e.target.files?.[0]) void importFile(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
        <button
          className="btn outline"
          onClick={() =>
            downloadFile("weddingwells-guests.csv", guestCsv(show), "text/csv")
          }
        >
          <Download size={17} /> Export CSV
        </button>
        <button
          className="text-link"
          onClick={() =>
            downloadFile(
              "guest-template.csv",
              guestColumns.join(",") + "\n",
              "text/csv",
            )
          }
        >
          CSV template
        </button>
      </div>
      <div className="table-scroll">
        <table className="data-table guest-table">
          <thead>
            <tr>
              <th>Guest or family</th>
              <th>Group</th>
              <th>Plus-ones</th>
              <th>Events</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {show.map((guest) => (
              <tr key={guest.id}>
                <th scope="row">
                  {guest.name}
                  <small>{guest.email}</small>
                </th>
                <td>
                  {guest.group || "Unassigned"} · {guest.side ?? "Both"}
                </td>
                <td>{Math.max(0, (guest.invited ?? guest.party) - 1)}</td>
                <td>
                  {guest.access
                    ? wedding.events
                        .filter((event) => guest.access?.includes(event.id))
                        .map((event) => event.name)
                        .join(", ") || "None"
                    : "All"}
                </td>
                <td>
                  <div className="button-row">
                    <button
                      className="text-link"
                      onClick={() => setForm(guest)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-link"
                      onClick={() => setShare(guest)}
                    >
                      Share & print
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!show.length && (
        <p className="form-empty">No guest invitations match this view.</p>
      )}
      <p className="form-status" role="status">
        {form === undefined ? status : ""}
      </p>
      {form !== undefined && (
        <Modal
          title={form ? "Edit invitation" : "New guest or family invitation"}
          onClose={() => setForm(undefined)}
        >
          <form className="form-stack" onSubmit={save}>
            <div className="form-grid">
              <Field label="Guest or family name">
                <input
                  required
                  name="name"
                  defaultValue={form?.name}
                  maxLength={90}
                />
              </Field>
              <Field label="Email address">
                <input
                  required
                  type="email"
                  name="email"
                  defaultValue={form?.email}
                />
              </Field>
              <Field label="Group">
                <input
                  name="group"
                  defaultValue={form?.group}
                  placeholder="Family, work, school friends"
                  maxLength={70}
                />
              </Field>
              <Field label="Family side">
                <select name="side" defaultValue={form?.side ?? "Both"}>
                  <option>Both</option>
                  <option>Bride</option>
                  <option>Groom</option>
                </select>
              </Field>
            </div>
            <div className="form-grid">
              <Field label="Party size including plus-ones">
                <input
                  name="party"
                  type="number"
                  min={1}
                  max={12}
                  required
                  defaultValue={form?.invited ?? form?.party ?? 1}
                />
              </Field>
              <Field label="Personal greeting">
                <input
                  name="greeting"
                  maxLength={160}
                  defaultValue={form?.greeting}
                />
              </Field>
            </div>
            <fieldset className="event-options">
              <legend>Assigned ceremonies</legend>
              {wedding.events.map((event) => (
                <label key={event.id}>
                  <input
                    type="checkbox"
                    name="access"
                    defaultChecked={
                      !form?.access || form.access.includes(event.id)
                    }
                    value={event.id}
                  />
                  {event.name}
                </label>
              ))}
            </fieldset>
            <button className="btn primary">
              Save invitation <ArrowRight size={16} />
            </button>
            <p className="form-status" role="status">
              {status}
            </p>
          </form>
        </Modal>
      )}
      {share && (
        <Modal
          title={"Invitation for " + share.name}
          onClose={() => setShare(undefined)}
        >
          <SharePanel
            path={guestPath(slug, share)}
            title={
              (share.greeting || "Dear " + share.name) +
              ", join " +
              coupleNames(wedding) +
              " for their wedding."
            }
          />
          <InviteCard guest={share} wedding={wedding} />
        </Modal>
      )}
    </section>
  );
}
