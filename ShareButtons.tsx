"use client";
import { useState } from "react";

export default function ShareButtons({ path, title }: { path: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = () => (typeof window !== "undefined" ? window.location.origin : "") + path;
  const text = `${title} by Prasenjit Mazumder`;

  async function share() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try { await navigator.share({ title: text, text, url: url() }); return; } catch { return; }
    }
    setOpen((o) => !o);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(url()); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  }

  const enc = (s: string) => encodeURIComponent(s);
  return (
    <div className="share">
      <button type="button" className="chip" onClick={share} aria-expanded={open} aria-label="Share">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
          <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        <span>Share</span>
      </button>
      {open && (
        <div className="share-menu" role="menu">
          <a role="menuitem" href={`https://wa.me/?text=${enc(text + " " + url())}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a role="menuitem" href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url())}`} target="_blank" rel="noopener noreferrer">Facebook</a>
          <a role="menuitem" href={`https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url())}`} target="_blank" rel="noopener noreferrer">X</a>
          <button role="menuitem" type="button" onClick={copy}>{copied ? "Link copied" : "Copy link"}</button>
        </div>
      )}
    </div>
  );
}
