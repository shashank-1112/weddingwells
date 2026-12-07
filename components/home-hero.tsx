"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { featured } from "@/lib/themes";
import { Kicker, Photo, ThemeArtwork } from "./ui";

const heroThemes = featured;
export function HomeHero() {
  const [active, setActive] = useState(0);
  const selected = heroThemes[active];
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="hero-image">
        <Photo src="/assets/hero.webp" alt="" priority sizes="100vw" />
      </div>
      <div className="hero-scrim" />
      <div className="wrap hero-inner">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <Kicker>One link. A lifetime of memories.</Kicker>
          <h1 id="hero-title">
            Your wedding. Your love story. <em>Your own digital world.</em>
          </h1>
          <p>
            Give every chapter a home, from the story of how you met to the
            films, photographs and voices you’ll keep.
          </p>
          <div className="button-row">
            <Link href="/builder" className="btn hero-primary">
              Create your experience <ArrowRight size={18} />
            </Link>
            <Link href="/themes" className="btn hero-outline">
              Explore experiences
            </Link>
          </div>
        </motion.div>
        <div className="hero-showcase">
          <div className="phone-stack">
            <Link
              href={"/demo/" + heroThemes[(active + 1) % heroThemes.length].id}
              className="hero-phone phone-back"
              aria-label={
                "Open " +
                heroThemes[(active + 1) % heroThemes.length].name +
                " demo"
              }
            >
              <ThemeArtwork
                phone
                theme={heroThemes[(active + 1) % heroThemes.length]}
              />
            </Link>
            <Link
              href={"/demo/" + selected.id}
              className="hero-phone phone-front"
              aria-label={"Open " + selected.name + " demo"}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selected.id}
                  className="phone-content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  <ThemeArtwork phone theme={selected} />
                  <span className="phone-demo-label">
                    Open invitation <ArrowUpRight size={13} />
                  </span>
                </motion.div>
              </AnimatePresence>
            </Link>
          </div>
          <div className="hero-dots" aria-label="Featured invitation previews">
            {heroThemes.map((theme, index) => (
              <button
                key={theme.id}
                type="button"
                aria-label={"Show " + theme.name}
                aria-pressed={active === index}
                onClick={() => setActive(index)}
              />
            ))}
            <span>{selected.name}</span>
          </div>
        </div>
        <a
          className="hero-scroll"
          href="#featured"
          aria-label="Scroll to featured themes"
        >
          <ArrowDown size={16} />
        </a>
      </div>
    </section>
  );
}
