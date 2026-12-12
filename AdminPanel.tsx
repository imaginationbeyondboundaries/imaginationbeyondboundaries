"use client";
import { useState } from "react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import type { Artwork, Enquiry } from "@/lib/store";

type Setup = { storage: boolean; blob: boolean; email: boolean };

// Shrink big phone photos before uploading (longest side 2400px, JPEG).
async function prepare(file: File): Promise<{ blob: Blob; width: number; height: number; name: string }> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej()), "image/jpeg", 0.88));
    return { blob, width: w, height: h, name: file.name.replace(/\.[^.]+$/, "") + ".jpg" };
  } catch {
    return { blob: file, width: 0, height: 0, name: file.name };
  }
}

function Fields({ a }: { a?: Partial<Artwork> }) {
  return (
    <>
      <label>Title<input name="title" defaultValue={a?.title || ""} maxLength={120} placeholder="Untitled" /></label>
      <div className="row2">
        <label>Medium<input name="medium" defaultValue={a?.medium ?? "Sculpture"} maxLength={120} /></label>
        <label>Size<input name="dimensions" defaultValue={a?.dimensions || ""} maxLength={120} placeholder="e.g. 30 × 20 × 15 cm" /></label>
      </div>
      <div className="row2">
        <label>Price (optional)<input name="price" defaultValue={a?.price || ""} maxLength={60} placeholder="e.g. ₹25,000 or Price on request" /></label>
        <label>Status
          <select name="status" defaultValue={a?.status || "available"}>
            <option value="available">Available</option>
            <option value="sold">Sold</option>
            <option value="not-for-sale">Not for sale</option>
          </select>
        </label>
      </div>
      <label>Description<textarea name="description" defaultValue={a?.description || ""} maxLength={4000} /></label>
    </>
  );
}

export default function AdminPanel({ arts: initial, likes, enquiries, setup }: { arts: Artwork[]; likes: Record<string, number>; enquiries: Enquiry[]; setup: Setup }) {
  const [arts, setArts] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  async function onUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("photo") as File | null;
    if (!file || !file.size) { setMsg({ ok: false, text: "Choose a photo first." }); return; }
    setBusy(true); setMsg({ ok: true, text: "Uploading photo…" });
    try {
      const p = await prepare(file);
      const blob = await upload(`art/${p.name}`, p.blob, { access: "public", handleUploadUrl: "/api/upload", contentType: p.blob.type || "image/jpeg" });
      const body = Object.fromEntries(fd.entries());
      delete (body as Record<string, unknown>).photo;
      const res = await fetch("/api/artworks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, image: blob.url, width: p.width, height: p.height }) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error);
      setArts((a) => [out.art, ...a]);
      form.reset(); setPreview(null);
      setMsg({ ok: true, text: "Added to the gallery." });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message || "Upload failed" });
    }
    setBusy(false);
  }

  async function onEdit(e: React.FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const body = { id, ...Object.fromEntries(new FormData(e.currentTarget).entries()) };
    const res = await fetch("/api/artworks", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const out = await res.json();
    if (!res.ok) { setMsg({ ok: false, text: out.error }); return; }
    setArts((a) => a.map((x) => (x.id === id ? out.art : x)));
    setEditing(null);
    setMsg({ ok: true, text: "Saved." });
  }

  async function onDelete(a: Artwork) {
    if (!window.confirm(`Remove “${a.title}” from the gallery?`)) return;
    const res = await fetch(`/api/artworks?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
    const out = await res.json();
    if (!res.ok) { setMsg({ ok: false, text: out.error }); return; }
    setArts((x) => x.filter((y) => y.id !== a.id));
    setMsg({ ok: true, text: "Removed." });
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/";
  }

  const missing = [!setup.storage && "Upstash Redis storage", !setup.blob && "Vercel Blob storage", !setup.email && "email (RESEND_API_KEY and CONTACT_EMAIL)"].filter(Boolean);

  return (
    <section className="section">
      <div className="wrap" style={{ display: "grid", gap: 40 }}>
        <div className="section-head" style={{ marginBottom: 0 }}>
          <div><p className="eyebrow">Admin</p><h1 style={{ fontSize: 40 }}>Manage the gallery</h1></div>
          <button className="btn" onClick={logout}>Sign out</button>
        </div>

        {missing.length > 0 && (
          <div className="note note-err">Still to set up in Vercel: {missing.join(", ")}. See the README for the steps.</div>
        )}
        {msg && <div className={"note " + (msg.ok ? "note-ok" : "note-err")} role="status">{msg.text}</div>}

        <div className="panel">
          <h2 style={{ fontSize: 26, marginBottom: 18 }}>Add a new work</h2>
          <form className="form" onSubmit={onUpload}>
            <label>Photo *
              <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required
                onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
            </label>
            {preview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Preview of the chosen photo" style={{ maxHeight: 240, width: "auto", borderRadius: 8 }} />
            )}
            <Fields />
            <div><button className="btn btn-solid" disabled={busy}>{busy ? "Uploading…" : "Add to gallery"}</button></div>
          </form>
        </div>

        <div>
          <h2 style={{ fontSize: 26, marginBottom: 18 }}>Works in the gallery ({arts.length})</h2>
          <div className="admin-list">
            {arts.map((a) => (
              <div key={a.id} className="admin-item">
                <div className="admin-thumb"><Image src={a.image} alt={a.title} fill sizes="96px" style={{ objectFit: "cover" }} /></div>
                {editing === a.id ? (
                  <form className="form" onSubmit={(e) => onEdit(e, a.id)}>
                    <Fields a={a} />
                    <div className="btns"><button className="btn btn-solid">Save</button><button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button></div>
                  </form>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div>
                      <h3 style={{ fontSize: 20 }}><a href={`/art/${a.id}`} style={{ color: "var(--text)" }}>{a.title}</a></h3>
                      <p className="muted">{[a.medium, a.dimensions, a.price, a.status.replace(/-/g, " ")].filter(Boolean).join(" · ")} · {likes[a.id] || 0} likes</p>
                    </div>
                    <div className="btns">
                      <button className="chip" onClick={() => setEditing(a.id)}>Edit</button>
                      <button className="chip" onClick={() => onDelete(a)}>Remove</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: 26, marginBottom: 8 }}>Recent enquiries</h2>
          <p className="muted" style={{ marginBottom: 16 }}>A copy of every enquiry is kept here, even if an email fails.</p>
          {enquiries.length === 0 ? <p className="muted">No enquiries yet.</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Name</th><th>Contact</th><th>Interest</th><th>Message</th></tr></thead>
                <tbody>
                  {enquiries.map((q) => (
                    <tr key={q.id}>
                      <td>{new Date(q.createdAt).toLocaleDateString("en-IN")}</td>
                      <td>{q.name}{q.city ? <><br /><span className="muted">{q.city}</span></> : null}</td>
                      <td><a href={`mailto:${q.email}`}>{q.email}</a>{q.phone ? <><br />{q.phone}</> : null}</td>
                      <td>{q.interest}{q.artwork ? <><br /><span className="muted">{q.artwork}</span></> : null}</td>
                      <td style={{ whiteSpace: "pre-wrap", minWidth: 220 }}>{q.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
