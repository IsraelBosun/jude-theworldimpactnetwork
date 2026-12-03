"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, checkPassword, newSessionValue } from "@/lib/adminAuth";

export async function login(_prevState, formData) {
  if (!process.env.ADMIN_PASSWORD) {
    return { error: "ADMIN_PASSWORD is not set on the server." };
  }
  if (!checkPassword(formData.get("password"))) {
    // Small delay to slow down guessing.
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Wrong password." };
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, newSessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: 60 * 60 * 12, // 12 hours
  });
  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}
