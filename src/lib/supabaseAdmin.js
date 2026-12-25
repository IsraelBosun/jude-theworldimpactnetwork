// Server-only Supabase client using the service role key, which bypasses RLS.
// Never import this from a client component, and never prefix the key with
// NEXT_PUBLIC_, or it would ship to the browser.

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin =
  url && serviceKey
    ? createClient(url, serviceKey, { auth: { persistSession: false } })
    : null;

// Tables shown on /admin, in tab order. Add new tables here.
export const ADMIN_TABLES = [
  { name: "october_2026", label: "Members (Join)" },
  { name: "feedback_2026", label: "Feedback 2026" },
  { name: "devotion_registrations", label: "Devotion" },
  { name: "october_webinar_registrations", label: "Webinar: October" },
  { name: "september_webinar_registrations", label: "Webinar: September" },
];

// Reads every row of a table, newest first, paging past Supabase's 1000-row cap.
export async function fetchAllRows(table) {
  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabaseAdmin
      .from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < pageSize) return rows;
  }
}

export async function countRows(table) {
  const { count, error } = await supabaseAdmin
    .from(table)
    .select("*", { count: "exact", head: true });
  return error ? null : count;
}
