import { Redis } from "@upstash/redis";

export type Artwork = {
  id: string;
  title: string;
  description: string;
  medium: string;
  dimensions: string;
  price: string;
  status: "available" | "sold" | "not-for-sale";
  image: string;
  width?: number;
  height?: number;
  createdAt: number;
};

export type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  interest: string;
  artwork: string;
  message: string;
  createdAt: number;
  emailed: boolean;
};

const SEEDS: Artwork[] = [
  { id: "seed-1", title: "Untitled I", description: "", medium: "Sculpture", dimensions: "", price: "", status: "available", image: "/art/untitled-1.jpg", width: 760, height: 1024, createdAt: 3 },
  { id: "seed-2", title: "Untitled II", description: "", medium: "Sculpture", dimensions: "", price: "", status: "available", image: "/art/untitled-2.jpg", width: 1086, height: 1448, createdAt: 2 },
  { id: "seed-3", title: "Untitled III", description: "", medium: "Sculpture", dimensions: "", price: "", status: "available", image: "/art/untitled-3.jpg", width: 1086, height: 1448, createdAt: 1 },
];

let client: Redis | null | undefined;
export function redis(): Redis | null {
  if (client !== undefined) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

async function ensureSeeded(r: Redis) {
  const done = await r.get("ibb:seeded");
  if (done) return;
  for (const s of SEEDS) await r.hset("ibb:artworks", { [s.id]: JSON.stringify(s) });
  await r.set("ibb:seeded", "1");
}

function parse(v: unknown): Artwork {
  return (typeof v === "string" ? JSON.parse(v) : v) as Artwork;
}

export async function listArtworks(): Promise<Artwork[]> {
  const r = redis();
  if (!r) return SEEDS;
  await ensureSeeded(r);
  const all = (await r.hgetall<Record<string, unknown>>("ibb:artworks")) || {};
  return Object.values(all).map(parse).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getArtwork(id: string): Promise<Artwork | null> {
  const r = redis();
  if (!r) return SEEDS.find((s) => s.id === id) || null;
  await ensureSeeded(r);
  const v = await r.hget("ibb:artworks", id);
  return v ? parse(v) : null;
}

export async function saveArtwork(a: Artwork) {
  const r = redis();
  if (!r) throw new Error("Storage is not connected yet");
  await ensureSeeded(r);
  await r.hset("ibb:artworks", { [a.id]: JSON.stringify(a) });
}

export async function deleteArtwork(id: string) {
  const r = redis();
  if (!r) throw new Error("Storage is not connected yet");
  await r.hdel("ibb:artworks", id);
  await r.hdel("ibb:likes", id);
}

export async function getLikes(): Promise<Record<string, number>> {
  const r = redis();
  if (!r) return {};
  const v = (await r.hgetall<Record<string, number | string>>("ibb:likes")) || {};
  return Object.fromEntries(Object.entries(v).map(([k, n]) => [k, Number(n) || 0]));
}

export async function changeLike(id: string, delta: 1 | -1): Promise<number> {
  const r = redis();
  if (!r) return 0;
  const n = await r.hincrby("ibb:likes", id, delta);
  if (n < 0) { await r.hset("ibb:likes", { [id]: 0 }); return 0; }
  return n;
}

export async function addEnquiry(e: Enquiry) {
  const r = redis();
  if (!r) return;
  await r.lpush("ibb:enquiries", JSON.stringify(e));
  await r.ltrim("ibb:enquiries", 0, 499);
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const r = redis();
  if (!r) return [];
  const v = await r.lrange("ibb:enquiries", 0, 199);
  return v.map((x) => (typeof x === "string" ? JSON.parse(x) : x) as Enquiry);
}
