import type { Metadata } from "next";
import ArtCard from "@/components/ArtCard";
import { getLikes, listArtworks } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gallery" };

export default async function Gallery() {
  const [arts, likes] = await Promise.all([listArtworks(), getLikes()]);
  return (
    <section className="section">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">Gallery</p>
            <h2>Works by Prasenjit Mazumder</h2>
          </div>
          <p className="muted">{arts.length} {arts.length === 1 ? "work" : "works"}</p>
        </div>
        <div className="grid">
          {arts.map((a) => <ArtCard key={a.id} art={a} likes={likes[a.id] || 0} />)}
        </div>
      </div>
    </section>
  );
}
