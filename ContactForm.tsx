"use client";
import { useState } from "react";

type Opt = { id: string; title: string };

export default function ContactForm({ artworks, preselect }: { artworks: Opt[]; preselect: string }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "Something went wrong. Please try again.");
      setState("ok");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("err");
    }
  }

  if (state === "ok") {
    return (
      <div className="note note-ok" role="status">
        Thank you. Your enquiry has been sent and we will get back to you soon.
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="row2">
        <label>Your name *<input name="name" required maxLength={100} autoComplete="name" /></label>
        <label>Email *<input name="email" type="email" required maxLength={150} autoComplete="email" /></label>
      </div>
      <div className="row2">
        <label>Phone / WhatsApp<input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
        <label>City / Country<input name="city" maxLength={80} autoComplete="address-level2" /></label>
      </div>
      <div className="row2">
        <label>I am interested in *
          <select name="interest" required defaultValue="Purchasing a work">
            <option>Purchasing a work</option>
            <option>Commissioning a piece</option>
            <option>Exhibition or collaboration</option>
            <option>Something else</option>
          </select>
        </label>
        <label>Artwork
          <select name="artwork" defaultValue={preselect}>
            <option value="">Not sure yet / general</option>
            {artworks.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </label>
      </div>
      <label>Message<textarea name="message" maxLength={3000} placeholder="Tell us a little about what you are looking for" /></label>
      <div className="hp" aria-hidden="true"><label>Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {state === "err" && <div className="note note-err" role="alert">{error}</div>}
      <div><button className="btn btn-solid" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send enquiry"}</button></div>
    </form>
  );
}
