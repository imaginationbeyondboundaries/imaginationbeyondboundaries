import Image from "next/image";
import Link from "next/link";
import type { Artwork } from "@/lib/store";
import LikeButton from "./LikeButton";
import ShareButtons from "./ShareButtons";

export default function ArtCard({ art, likes }: { art: Artwork; likes: number }) {
  return (
    <article className="card">
      <Link href={`/art/${art.id}`} className="card-img" aria-label={`View ${art.title}`}>
        <Image src={art.image} alt={art.title} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" style={{ objectFit: "cover" }} />
        {art.status === "sold" && <span className="badge">Sold</span>}
      </Link>
      <div className="card-body">
        <div>
          <h3><Link href={`/art/${art.id}`}>{art.title}</Link></h3>
          {art.medium && <p className="muted">{art.medium}</p>}
        </div>
        <div className="actions">
          <LikeButton id={art.id} initial={likes} />
          <ShareButtons path={`/art/${art.id}`} title={art.title} />
        </div>
      </div>
    </article>
  );
}
