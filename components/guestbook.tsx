"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Heart } from "lucide-react";
import { readLocal, saveLocal, useLocal } from "@/lib/local";
import { emptyWishes, id, mockWishes, wishStoreKey } from "@/lib/wedding";

export function Guestbook({
  slug,
  sample,
  preview,
  children,
}: {
  slug: string;
  sample: boolean;
  preview: boolean;
  children: ReactNode;
}) {
  const storageKey = wishStoreKey(slug);
  const { value: wishes, ready } = useLocal(storageKey, emptyWishes);
  const [status, setStatus] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name")).trim();
    const message = String(fields.get("message")).trim();
    if (!name || !message) {
      setStatus("Please enter your name and a message.");
      return;
    }
    if (preview) {
      setStatus("This is how a guest’s wish will be confirmed.");
      return;
    }
    if (
      saveLocal(storageKey, [
        { id: id(), name, message },
        ...readLocal(storageKey, emptyWishes),
      ])
    ) {
      form.reset();
      setStatus("Your wish was added to the guestbook.");
    } else setStatus("Your browser could not save the wish.");
  }

  return (
    <>
      {children}
      <div className="invite-wishes">
        {[...wishes, ...(sample ? mockWishes : [])].map((wish) => (
          <blockquote key={wish.id}>
            <p>“{wish.message}”</p>
            <cite>{wish.name}</cite>
          </blockquote>
        ))}
      </div>
      <form className="invite-form" onSubmit={submit}>
        <label className="field">
          Your name
          <input name="name" required maxLength={90} autoComplete="name" />
        </label>
        <label className="field">
          Your wedding wish
          <textarea name="message" required maxLength={500} rows={3} />
        </label>
        <button className="invite-btn" type="submit" disabled={!ready}>
          Sign the guestbook <Heart size={16} />
        </button>
        <p className="form-status" role="status">
          {status}
        </p>
      </form>
    </>
  );
}
