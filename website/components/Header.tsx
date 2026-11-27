"use client";

import { useEffect, useState } from "react";
import { Github, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { SmartDownloadLink } from "./SmartDownloadLink";
import { site, type ReleaseDownloads } from "@/lib/site";

export function Header({ release }: { release: ReleaseDownloads }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <a href="#top" className="site-header__brand" aria-label="Meridian home" onClick={() => setOpen(false)}>
          <Logo inverted />
        </a>
        <nav className={`site-nav${open ? " site-nav--open" : ""}`} aria-label="Main navigation">
          <a href="#features" onClick={() => setOpen(false)}>Features</a>
          <a href="#converter" onClick={() => setOpen(false)}>Time converter</a>
          <a href="#meetings" onClick={() => setOpen(false)}>Meetings</a>
          <a href="#download" onClick={() => setOpen(false)}>Download</a>
          <a
            className="site-nav__github-mobile"
            href={site.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <Github size={17} aria-hidden="true" />
          </a>
        </nav>
        <div className="site-header__actions">
          <a
            className="icon-link site-header__github"
            href={site.github}
            target="_blank"
            rel="noreferrer"
            aria-label="Meridian on GitHub"
          >
            <Github size={19} strokeWidth={1.7} aria-hidden="true" />
          </a>
          <SmartDownloadLink release={release} className="site-header__download" />
          <button
            className="icon-link site-header__menu"
            type="button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
