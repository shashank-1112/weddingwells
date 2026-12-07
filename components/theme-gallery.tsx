"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { categories, themes, type Theme } from "@/lib/themes";
import { experienceDemo } from "@/lib/regions";
import { Invitation } from "./invitation";
import { PreviewFrame } from "./preview-frame";
import { DeviceToggle, Kicker, ThemeCard } from "./ui";

export function ThemeGallery() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [tier, setTier] = useState("All tiers");
  const matching = themes.filter(
    (theme) =>
      (category === categories[0] ||
        (category === "Regional"
          ? !!theme.region
          : theme.category === category)) &&
      (tier === "All tiers" || theme.premium === (tier === "Premium")) &&
      [theme.name, theme.category, theme.description, theme.tagline]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="section gallery-section">
      <div className="wrap">
        <div className="gallery-tools">
          <div className="filter-tabs" role="group" aria-label="Categories">
            {categories.map((item) => (
              <button
                onClick={() => setCategory(item)}
                type="button"
                aria-pressed={item === category}
                key={item}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="gallery-search">
            <label>
              <Search size={18} />
              <input
                type="search"
                placeholder="Search experiences"
                aria-label="Search experiences"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <select
              aria-label="Theme tier"
              value={tier}
              onChange={(e) => setTier(e.target.value)}
            >
              <option>All tiers</option>
              <option>Standard</option>
              <option>Premium</option>
            </select>
          </div>
        </div>
        <p className="filter-count" role="status">
          {matching.length} {matching.length === 1 ? "theme" : "themes"}
        </p>
        <div className="theme-grid">
          {matching.map((theme) => (
            <ThemeCard key={theme.id} theme={theme} />
          ))}
        </div>
        {!matching.length && (
          <div className="empty-state">
            <h2>No experiences found</h2>
            <p>Try a different search or clear the filters.</p>
            <button
              className="btn outline"
              onClick={() => {
                setQuery("");
                setCategory(categories[0]);
                setTier("All tiers");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export function ThemeDetail({ theme }: { theme: Theme }) {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    setMobile(window.matchMedia("(max-width: 660px)").matches);
  }, []);
  return (
    <div className="wrap section theme-detail">
      <Link className="text-link" href="/themes">
        <ArrowLeft size={17} /> All experiences
      </Link>
      <div className="theme-detail-intro">
        <div>
          <Kicker>{theme.tagline}</Kicker>
          <h1>{theme.name}</h1>
          <p>{theme.description}</p>
        </div>
        <div>
          <p className="eyebrow">
            {theme.category} ·{" "}
            {theme.premium ? "Premium theme" : "Standard theme"}
          </p>
          <div className="button-row">
            <Link className="btn primary" href={"/builder?theme=" + theme.id}>
              Select experience <ArrowRight size={17} />
            </Link>
            <Link className="btn outline" href={"/demo/" + theme.id}>
              Live preview <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </div>
      <div className="preview-toolbar">
        <strong>Invitation preview</strong>
        <DeviceToggle mobile={mobile} onChange={setMobile} />
      </div>
      <div className="theme-detail-stage">
        <PreviewFrame mobile={mobile}>
          <Invitation wedding={experienceDemo(theme.id)} preview sample />
        </PreviewFrame>
      </div>
    </div>
  );
}
