"use client";

import { useMedia } from "@/lib/media";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  Copy,
  Diamond,
  Heart,
  Link2,
  Menu,
  Monitor,
  Share2,
  Smartphone,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { downloadLink } from "@/lib/local";
import { imagePath, type Theme } from "@/lib/themes";
import { dateLabel } from "@/lib/wedding";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={"brand" + (light ? " brand-light" : "")}
      aria-label="WeddingWells home"
    >
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 38 38" fill="none">
          <path
            d="M19 32C8 27 5 19 9 13c3-4 8-3 10 1 2-4 7-5 10-1 4 6 1 14-10 19Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M19 29c-4-3-7-6-7-10m7 10c4-3 7-6 7-10M19 6V2m-4 3 2 3m6-3-2 3"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span>
        WeddingWells<span aria-hidden="true">.</span>
      </span>
    </Link>
  );
}
const nav = [
  ["Experiences", "/themes"],
  ["How It Works", "/how-it-works"],
  ["Pricing", "/pricing"],
  ["For Partners", "/partners"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav
          className={open ? "main-nav nav-open" : "main-nav"}
          aria-label="Main navigation"
        >
          {nav.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link
            className="mobile-login"
            href="/login"
            onClick={() => setOpen(false)}
          >
            Log in
          </Link>
        </nav>
        <div className="header-actions">
          <Link className="login-link" href="/login">
            Log in
          </Link>
          <Link
            className="btn primary header-start"
            href="/builder"
            onClick={() => setOpen(false)}
          >
            Get started <ArrowRight size={15} />
          </Link>
          <button
            className="icon-btn hamburger"
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand light />
            <p>One link. A lifetime of memories.</p>
          </div>
          <div>
            <h2>Explore</h2>
            {nav.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </div>
          <div>
            <h2>WeddingWells</h2>
            <Link href="/about">About us</Link>
            <Link href="/faqs">FAQs</Link>
            <Link href="/story-director">AI Story Director</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/dashboard">Couple dashboard</Link>
            <Link href="/memories">Post-wedding memories</Link>
          </div>
          <div>
            <h2>Your invitation</h2>
            <Link href="/builder">
              Create a website <ArrowRight size={14} />
            </Link>
            <Link href="/invite/aarav-and-ananya">
              Open a sample invitation
            </Link>
          </div>
        </div>
        <div className="footer-base">
          <span>© 2026 WeddingWells</span>
          <div>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
          <span>Made for the celebrations we remember.</span>
        </div>
      </div>
    </footer>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="kicker">
      <span aria-hidden="true" /> {children}
    </p>
  );
}
export function Flourish({ size = 24 }: { size?: number }) {
  return (
    <span className="flourish" aria-hidden="true">
      <i />
      <Diamond size={size} strokeWidth={1} />
      <i />
    </span>
  );
}
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0.88, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -20px" }}
      transition={{ duration: 0.48 }}
    >
      {children}
    </motion.div>
  );
}

export function Photo({
  src,
  alt,
  className = "",
  priority = false,
  sizes = "(max-width: 700px) 100vw, 45vw",
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  style?: React.CSSProperties;
}) {
  const resolved = useMedia(src);
  if (!resolved) return null;
  return (
    <Image
      src={resolved}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      preload={priority}
      unoptimized={
        resolved.startsWith("blob:") ||
        src.startsWith("data:") ||
        src.endsWith(".svg")
      }
      style={style}
    />
  );
}

export function ThemeArtwork({
  theme,
  phone = false,
}: {
  theme: Theme;
  phone?: boolean;
}) {
  const names =
    theme.id === "maharashtrian-traditional"
      ? ["Aditya", "Mrunal", "20 February 2027"]
      : theme.id === "wedding-editorial"
        ? ["Kabir", "Ira", "21 March 2027"]
        : ["Aarav", "Ananya", "14 February 2027"];
  return (
    <div
      className={"theme-art art-" + theme.motif + (phone ? " art-phone" : "")}
      style={
        {
          "--ta-bg": theme.bg,
          "--ta-ink": theme.ink,
          "--ta-accent": theme.accent,
          "--ta-font": theme.font,
        } as React.CSSProperties
      }
    >
      <div className="art-photo">
        <Photo
          src={imagePath(theme.image)}
          alt=""
          sizes="(max-width: 700px) 80vw, 400px"
        />
      </div>
      <div className="art-type">
        <span>{theme.intro}</span>
        <strong>
          {names[0]} <i>&amp;</i> {names[1]}
        </strong>
        <small>{names[2]}</small>
      </div>
      <span className="art-ornament" aria-hidden="true">
        <Diamond size={16} strokeWidth={1} />
      </span>
    </div>
  );
}

export function ThemeCard({ theme }: { theme: Theme }) {
  return (
    <article className="theme-card">
      <Link
        href={"/themes/" + theme.id}
        className="theme-card-art"
        aria-label={"Explore " + theme.name}
      >
        <ThemeArtwork theme={theme} />
        <span className="theme-tier">
          {theme.premium ? "Premium" : "Standard"}
        </span>
      </Link>
      <div className="theme-card-copy">
        <div>
          <p className="eyebrow">{theme.category}</p>
          <h3>
            <Link href={"/themes/" + theme.id}>{theme.name}</Link>
          </h3>
        </div>
        <Link
          href={"/themes/" + theme.id}
          className="circle-link"
          aria-label={"View " + theme.name}
        >
          <ArrowRight size={19} />
        </Link>
      </div>
    </article>
  );
}

export function DeviceToggle({
  mobile,
  onChange,
}: {
  mobile: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="device-toggle" role="group" aria-label="Preview size">
      <button
        type="button"
        onClick={() => onChange(false)}
        aria-pressed={!mobile}
      >
        <Monitor size={17} /> <span>Desktop</span>
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        aria-pressed={mobile}
      >
        <Smartphone size={17} /> <span>Mobile</span>
      </button>
    </div>
  );
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-inner">
        <div className="modal-top">
          <h2>{title}</h2>
          <button
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function SharePanel({ path, title }: { path: string; title: string }) {
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    let active = true;
    const target = new URL(path, window.location.origin).href;
    setUrl(target);
    import("qrcode")
      .then(({ toDataURL }) =>
        toDataURL(target, {
          width: 376,
          margin: 2,
          color: { dark: "#381e2a", light: "#ffffff" },
        }),
      )
      .then((result) => {
        if (active) setQr(result);
      })
      .catch(() => {
        if (active) setStatus("QR code could not be generated.");
      });
    return () => {
      active = false;
    };
  }, [path]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Invitation link copied.");
    } catch {
      setStatus("Select and copy the invitation address.");
    }
  }
  return (
    <div className="share-panel">
      <div className="share-qr">
        {qr ? (
          <Image
            src={qr}
            alt="Invitation QR code"
            width={154}
            height={154}
            unoptimized
          />
        ) : (
          <span role="status">Preparing QR code…</span>
        )}
      </div>
      <label className="field">
        Invitation link
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
      </label>
      <div className="button-row">
        <button className="btn primary" onClick={copy} disabled={!url}>
          {status.includes("copied") ? <Check size={17} /> : <Copy size={17} />}{" "}
          Copy link
        </button>
        <button
          className="btn outline"
          onClick={() => downloadLink("wedora-invitation.png", qr)}
          disabled={!qr}
        >
          <ArrowDownToLine size={17} /> QR code
        </button>
      </div>
      <div className="button-row">
        {url && (
          <a
            className="text-link"
            href={
              "https://wa.me/?text=" + encodeURIComponent(title + " " + url)
            }
            rel="noreferrer"
            target="_blank"
          >
            <Share2 size={16} /> WhatsApp
          </a>
        )}
        {typeof navigator !== "undefined" && !!navigator.share && (
          <button
            className="text-link"
            type="button"
            onClick={() => {
              void navigator.share({ title, url }).catch(() => {});
            }}
          >
            <Link2 size={16} /> More sharing options
          </button>
        )}
      </div>
      <p className="form-status" role="status">
        {status}
      </p>
    </div>
  );
}

export function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  if (!date || now === undefined) return <p>{dateLabel(date)}</p>;
  const remaining = new Date(date + "T00:00:00+05:30").valueOf() - now;
  if (remaining <= 0)
    return (
      <p className="countdown-past">
        <Heart size={18} /> Our wedding day · {dateLabel(date)}
      </p>
    );
  const seconds = Math.floor(remaining / 1000);
  const parts = [
    [Math.floor(seconds / 86400), "Days"],
    [Math.floor(seconds / 3600) % 24, "Hours"],
    [Math.floor(seconds / 60) % 60, "Minutes"],
    [seconds % 60, "Seconds"],
  ] as const;
  return (
    <div className="countdown" aria-label="Time until the wedding">
      {parts.map(([value, label]) => (
        <div key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
