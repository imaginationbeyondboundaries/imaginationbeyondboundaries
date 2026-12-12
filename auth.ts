import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "crypto";

const COOKIE = "ibb_admin";

function token(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHash("sha256").update("ibb:" + pw).digest("hex");
}

export function checkPassword(pw: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = Buffer.from(createHash("sha256").update(pw).digest("hex"));
  const b = Buffer.from(createHash("sha256").update(real).digest("hex"));
  return timingSafeEqual(a, b);
}

export async function setAdminCookie() {
  const t = token();
  if (!t) return;
  (await cookies()).set(COOKIE, t, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function clearAdminCookie() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const t = token();
  if (!t) return false;
  const c = (await cookies()).get(COOKIE)?.value;
  return !!c && c.length === t.length && timingSafeEqual(Buffer.from(c), Buffer.from(t));
}
