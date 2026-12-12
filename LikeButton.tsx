"use client";
import { useEffect, useState } from "react";

export default function LikeButton({ id, initial }: { id: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try { setLiked(localStorage.getItem("liked:" + id) === "1"); } catch {}
  }, [id]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    const next = !liked;
    setLiked(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try { localStorage.setItem("liked:" + id, next ? "1" : "0"); } catch {}
    try {
      const res = await fetch("/api/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, delta: next ? 1 : -1 }) });
      const data = await res.json();
      if (typeof data.count === "number") setCount(data.count);
    } catch {}
    setBusy(false);
  }

  return (
    <button type="button" className={"chip" + (liked ? " chip-on" : "")} onClick={toggle} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
      <span>{count}</span>
    </button>
  );
}
