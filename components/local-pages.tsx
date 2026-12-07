"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Heart,
  LockKeyhole,
} from "lucide-react";
import { addOns, currency, getPlan } from "@/lib/plans";
import {
  coupleNames,
  demoWedding,
  draftKey,
  id,
  publicationKey,
  slugFor,
  type Publication,
  type Wedding,
} from "@/lib/wedding";
import { readLocal, saveLocal, useLocal } from "@/lib/local";
import { firstInvalidStep } from "@/lib/validation";
import { Brand, Kicker, SharePanel } from "./ui";
import { Invitation } from "./invitation";
import { Field } from "./builder-fields";

export function Checkout({
  planId,
  upgrade,
}: {
  planId?: string;
  upgrade?: boolean;
}) {
  const router = useRouter();
  const { value: draft, ready } = useLocal<Wedding | null>(draftKey, null);
  const { value: current } = useLocal<Publication | null>(publicationKey, null);
  const base = upgrade ? (current?.wedding ?? draft) : draft;
  const plan = getPlan(planId ?? base?.plan ?? "signature");
  const [extras, setExtras] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const extraPrice = addOns
    .filter((addOn) => extras.includes(addOn.id))
    .reduce((sum, item) => sum + item.price, 0);
  const basePrice =
    upgrade && current
      ? Math.max(0, plan.price - getPlan(current.wedding.plan).price)
      : plan.price;
  const total = basePrice + extraPrice;
  const valid =
    base && firstInvalidStep(base) === undefined && plan.id !== "bespoke";
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!base || !valid || submitting) return;
    setSubmitting(true);
    const previous = readLocal<Publication | null>(publicationKey, null);
    const word = slugFor(base);
    const newSlug = word === "aarav-and-ananya" ? word + "-wedding" : word;
    const order: Publication = {
      slug: previous?.slug ?? newSlug,
      date: new Date().toISOString(),
      wedding: { ...base, plan: plan.id },
      extras: [
        ...new Set([...(upgrade ? (previous?.extras ?? []) : []), ...extras]),
      ],
      total,
      order: "WW-" + id().slice(0, 8).toUpperCase(),
    };
    if (!saveLocal(publicationKey, order)) {
      setError(
        "Browser storage is full. Remove a media file from your draft and try again.",
      );
      setSubmitting(false);
      return;
    }
    if (!upgrade) saveLocal(draftKey, order.wedding);
    else if (draft) saveLocal(draftKey, { ...draft, plan: plan.id });
    router.push("/order-confirmation");
  }
  return (
    <section className="section">
      <div className="wrap checkout-wrap">
        <Link
          className="text-link"
          href={upgrade ? "/dashboard?tab=package" : "/builder?step=publish"}
        >
          <ArrowLeft size={17} />{" "}
          {upgrade ? "Back to dashboard" : "Back to builder"}
        </Link>
        <div className="section-head">
          <Kicker>
            {upgrade ? "Package upgrade" : "Wedding website order"}
          </Kicker>
          <h1>Demo checkout</h1>
          <p>
            Confirm the details below to publish your invitation in this
            browser.
          </p>
        </div>
        {!ready ? (
          <p role="status">Loading your order…</p>
        ) : !valid ? (
          <div className="empty-state">
            <h2>Your invitation needs a few details</h2>
            <p>
              Add both names and a wedding date, then review your ceremonies in
              the builder.
            </p>
            <Link className="btn primary" href="/builder">
              Continue in the builder <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <form className="checkout-grid" onSubmit={submit}>
            <div className="form-stack">
              <div className="form-panel">
                <h2>Contact details</h2>
                <div className="form-grid">
                  <Field label="Name">
                    <input
                      required
                      name="name"
                      autoComplete="name"
                      defaultValue={base.bride.name}
                    />
                  </Field>
                  <Field label="Email address">
                    <input
                      required
                      name="email"
                      type="email"
                      autoComplete="email"
                      defaultValue={base.contact}
                    />
                  </Field>
                </div>
              </div>
              <div className="form-panel">
                <h2>Optional add-ons</h2>
                {addOns.map((item) => (
                  <label className="check-option" key={item.id}>
                    <input
                      type="checkbox"
                      checked={
                        extras.includes(item.id) ||
                        !!(upgrade && current?.extras.includes(item.id))
                      }
                      disabled={
                        !!(upgrade && current?.extras.includes(item.id))
                      }
                      onChange={(e) =>
                        setExtras(
                          e.target.checked
                            ? [...extras, item.id]
                            : extras.filter((value) => value !== item.id),
                        )
                      }
                    />
                    <span>
                      <strong>{item.name}</strong>
                      <small>{item.detail}</small>
                    </span>
                    <strong>
                      {upgrade && current?.extras.includes(item.id)
                        ? "Included"
                        : currency(item.price)}
                    </strong>
                  </label>
                ))}
              </div>
              <div className="form-panel">
                <h2>
                  <LockKeyhole size={20} /> Simulated payment
                </h2>
                <p>
                  No charge will be made. This flow uses a demo payment method
                  and needs no card or UPI details.
                </p>
                <label className="check-option">
                  <input type="checkbox" required />
                  <span>I understand this is a local demonstration.</span>
                </label>
              </div>
            </div>
            <aside className="order-summary">
              <Kicker>Order summary</Kicker>
              <h2>{coupleNames(base)}</h2>
              <div>
                <span>
                  {plan.name}
                  {upgrade ? " upgrade" : ""}
                </span>
                <strong>{currency(basePrice)}</strong>
              </div>
              <div>
                <span>Optional add-ons</span>
                <strong>{currency(extraPrice)}</strong>
              </div>
              <div className="order-total">
                <span>Total (simulated)</span>
                <strong>{currency(total)}</strong>
              </div>
              <button className="btn primary" disabled={submitting}>
                {submitting
                  ? "Publishing…"
                  : upgrade
                    ? "Confirm upgrade"
                    : "Simulate payment & publish"}{" "}
                <ArrowRight size={17} />
              </button>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}

export function OrderConfirmation() {
  const { value: order, ready } = useLocal<Publication | null>(
    publicationKey,
    null,
  );
  return (
    <section className="section">
      <div className="wrap confirmation">
        <CheckCircle2 size={41} strokeWidth={1.2} />
        <Kicker>Order confirmation</Kicker>
        <h1>{order ? "Your invitation is published." : "Your orders"}</h1>
        {!ready ? (
          <p role="status">Loading your order…</p>
        ) : !order ? (
          <>
            <p>
              Once you publish in the demo checkout, your confirmation and QR
              code appear here.
            </p>
            <Link className="btn primary" href="/builder">
              Open the builder <ArrowRight size={17} />
            </Link>
          </>
        ) : (
          <>
            <p>
              {coupleNames(order.wedding)} · {getPlan(order.wedding.plan).name}{" "}
              · {order.order}
            </p>
            <p>
              The invitation is available in the browser used to publish it.
            </p>
            <SharePanel
              path={"/invite/" + order.slug}
              title={coupleNames(order.wedding)}
            />
            <div className="button-row">
              <Link className="btn primary" href={"/invite/" + order.slug}>
                Open invitation <ArrowRight size={17} />
              </Link>
              <Link className="btn outline" href="/dashboard">
                Couple dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function DraftPreview() {
  const { value: wedding, ready } = useLocal(draftKey, demoWedding);
  return (
    <>
      {ready ? (
        <Invitation
          wedding={wedding}
          back="/builder?step=preview"
          sample={wedding === demoWedding}
          test
        />
      ) : (
        <div className="route-message" role="status">
          Preparing the wedding preview…
        </div>
      )}
    </>
  );
}

export function ContactForm({ topic }: { topic?: string }) {
  const [status, setStatus] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const list = readLocal<Record<string, unknown>[]>("wedora:enquiries", []);
    if (
      saveLocal("wedora:enquiries", [
        { ...data, date: new Date().toISOString() },
        ...list,
      ])
    ) {
      form.reset();
      setStatus(
        "Your enquiry was saved in this browser for the demonstration.",
      );
    } else setStatus("Your browser could not save the enquiry.");
  }
  return (
    <form className="form-panel contact-form form-stack" onSubmit={submit}>
      <div className="form-grid">
        <Field label="Name">
          <input name="name" required maxLength={90} autoComplete="name" />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required autoComplete="email" />
        </Field>
      </div>
      <Field label="What can we help with?">
        <select
          defaultValue={topic === "Bespoke" ? "Bespoke" : "General enquiry"}
          name="topic"
        >
          <option>General enquiry</option>
          <option>Bespoke</option>
          <option>Existing website</option>
          <option>Packages and pricing</option>
        </select>
      </Field>
      <Field label="Message">
        <textarea name="message" required rows={5} maxLength={1500} />
      </Field>
      <button className="btn primary">
        Save demo enquiry <ArrowRight size={17} />
      </button>
      <p className="form-status" role="status">
        {status}
      </p>
    </form>
  );
}

export function AccountForm({ register = false }: { register?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const email = String(values.get("email")).trim();
    const name = register
      ? String(values.get("name")).trim()
      : email.split("@")[0];
    if (!name) {
      setError("Please enter your name.");
      return;
    }
    if (!saveLocal("wedora:profile", { name, email })) {
      setError("Your browser could not save the demo profile.");
      return;
    }
    router.push("/dashboard");
  }
  return (
    <section className="account-section">
      <div className="account-card form-panel">
        <Heart size={25} strokeWidth={1.3} />
        <h1>{register ? "Create your account" : "Welcome back"}</h1>
        <p>
          {register
            ? "Start planning your wedding website."
            : "Open your couple dashboard."}
        </p>
        <form className="form-stack" onSubmit={submit}>
          {register && (
            <Field label="Your name">
              <input name="name" autoComplete="name" required maxLength={90} />
            </Field>
          )}
          <Field label="Email address">
            <input name="email" type="email" autoComplete="email" required />
          </Field>
          <Field label="Demo password">
            <input
              name="password"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              minLength={6}
              required
              placeholder="Use any six or more characters"
            />
          </Field>
          <button className="btn primary">
            {register ? "Create demo account" : "Log in to demo"}{" "}
            <ArrowRight size={17} />
          </button>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>
        <p className="account-note">
          <FileCheck2 size={17} /> Demo profile only. Passwords are discarded.
        </p>
        <p>
          {register ? "Already registered?" : "Creating an invitation?"}{" "}
          <Link className="text-link" href={register ? "/login" : "/register"}>
            {register ? "Log in" : "Register"}
          </Link>
        </p>
      </div>
    </section>
  );
}
