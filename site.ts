export const SITE = {
  name: "Imagination Beyond Boundaries",
  artist: "Prasenjit Mazumder",
  tagline: "An Imagination Beyond Boundaries",
  place: "Lumding, Assam · India",
  url: process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
};
