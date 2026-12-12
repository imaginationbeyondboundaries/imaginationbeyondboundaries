"use client";
import { useState } from "react";

export default function AdminLogin() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    const password = new FormData(e.currentTarget).get("password");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (res.ok) { window.location.reload(); return; }
    const out = await res.json().catch(() => ({}));
    setError(out.error || "Could not sign in");
    setBusy(false);
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      {error && <div className="note note-err" role="alert">{error}</div>}
      <div><button className="btn btn-solid" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></div>
    </form>
  );
}
