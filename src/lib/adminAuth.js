// Admin session helpers. Server-only: never import this from a client component.
//
// The session cookie holds an HMAC of a fixed label keyed by ADMIN_PASSWORD.
// Nothing secret is stored in the cookie, and changing ADMIN_PASSWORD logs
// everyone out.

import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "tmmf_admin";

function sessionToken() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", password).update("tmmf-admin-session").digest("hex");
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function checkPassword(input) {
  const password = process.env.ADMIN_PASSWORD;
  return Boolean(password) && safeEqual(input || "", password);
}

export function newSessionValue() {
  return sessionToken();
}

export async function isAdmin() {
  const token = sessionToken();
  if (!token) return false;
  const store = await cookies();
  const value = store.get(ADMIN_COOKIE)?.value;
  return Boolean(value) && safeEqual(value, token);
}
