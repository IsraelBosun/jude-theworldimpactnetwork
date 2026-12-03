"use client";

import { useMemo, useState } from "react";

const HIDDEN = new Set(["id"]);
// Shown together in the pinned "Name" column instead of as their own columns.
const NAME_FIELDS = new Set(["first_name", "last_name"]);

function formatCell(key, value) {
  if (value == null || value === "") return "";
  if (key.endsWith("_at") || key.endsWith("_date")) {
    const d = new Date(value);
    if (!isNaN(d)) {
      return d.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }
  return String(value);
}

function toCsv(columns, rows) {
  const esc = (v) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns.join(","), ...rows.map((r) => columns.map((c) => esc(r[c])).join(","))].join("\n");
}

function Cell({ column, value }) {
  if (value == null || value === "") return <span className="text-gray-300">-</span>;
  if (column === "email") {
    return (
      <a href={`mailto:${value}`} className="text-[#173574] underline underline-offset-2 whitespace-nowrap">
        {value}
      </a>
    );
  }
  if (column === "phone") {
    return (
      <a href={`tel:${value}`} className="text-[#173574] underline underline-offset-2 whitespace-nowrap">
        {value}
      </a>
    );
  }
  const text = formatCell(column, value);
  const isDate = column.endsWith("_at") || column.endsWith("_date");
  return (
    <span className={isDate ? "whitespace-nowrap text-gray-500" : "block min-w-32 max-w-64 whitespace-pre-wrap wrap-break-word"}>
      {text}
    </span>
  );
}

export default function TableView({ table, rows }) {
  const [query, setQuery] = useState("");

  // Every column, for search and CSV export.
  const columns = useMemo(() => {
    const keys = new Set();
    rows.forEach((r) => Object.keys(r).forEach((k) => keys.add(k)));
    // created_at last so the person's details come first.
    return [...keys]
      .filter((k) => !HIDDEN.has(k))
      .sort((a, b) => (a === "created_at") - (b === "created_at"));
  }, [rows]);

  const hasName = columns.some((c) => NAME_FIELDS.has(c));
  const bodyColumns = hasName ? columns.filter((c) => !NAME_FIELDS.has(c)) : columns;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => columns.some((c) => String(r[c] ?? "").toLowerCase().includes(q)));
  }, [rows, columns, query]);

  function downloadCsv() {
    const blob = new Blob([toCsv(columns, filtered)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${table}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-3 md:mb-4">
        <div className="relative w-full md:max-w-md">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, phone, city..."
            className="w-full rounded-2xl border border-gray-300 bg-white pl-11 pr-4 py-3 text-base md:text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
          />
        </div>
        <div className="flex items-center justify-between md:justify-end gap-4">
          <span className="text-sm text-gray-500">
            {filtered.length === rows.length
              ? `${rows.length} ${rows.length === 1 ? "person" : "people"}`
              : `${filtered.length} of ${rows.length}`}
          </span>
          <button
            onClick={downloadCsv}
            disabled={!filtered.length}
            className="flex items-center gap-2 rounded-full bg-[#173574] text-white text-sm font-semibold px-5 py-2.5 disabled:opacity-50 active:scale-95 transition"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            CSV
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-gray-500 py-16 text-center">No rows in this table yet.</p>
      ) : filtered.length === 0 ? (
        <p className="text-gray-500 py-16 text-center">No one matches &ldquo;{query}&rdquo;.</p>
      ) : (
        <>
          <p className="md:hidden text-xs text-gray-400 mb-2">Swipe the table sideways to see every column.</p>
          <div className="overflow-auto overscroll-x-contain rounded-2xl border border-gray-200 bg-white shadow-sm max-h-[75dvh] md:max-h-[70vh]">
            <table className="min-w-full text-xs md:text-sm border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="sticky top-0 z-20 bg-[#173574] text-white/60 font-semibold text-left px-2.5 md:px-4 py-3">#</th>
                  {hasName && (
                    <th className="sticky top-0 left-0 z-30 bg-[#173574] text-white font-semibold text-left px-3 md:px-4 py-3 shadow-[2px_0_0_rgba(255,255,255,0.15)]">
                      Name
                    </th>
                  )}
                  {bodyColumns.map((c) => (
                    <th key={c} className="sticky top-0 z-20 bg-[#173574] text-white font-semibold text-left px-3 md:px-4 py-3 whitespace-nowrap capitalize">
                      {c === "created_at" ? "Signed up" : c.replace(/_/g, " ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={r.id ?? i} className="group">
                    <td className="px-2.5 md:px-4 py-2.5 align-top text-gray-400 border-t border-gray-100 bg-white group-even:bg-gray-50 group-hover:bg-[#FBF6E4]">
                      {i + 1}
                    </td>
                    {hasName && (
                      <td className="sticky left-0 z-10 px-3 md:px-4 py-2.5 align-top font-semibold text-gray-900 whitespace-nowrap border-t border-gray-100 bg-white group-even:bg-gray-50 group-hover:bg-[#FBF6E4] shadow-[2px_0_0_rgba(0,0,0,0.06)]">
                        {[r.first_name, r.last_name].filter(Boolean).join(" ") || "-"}
                      </td>
                    )}
                    {bodyColumns.map((c) => (
                      <td key={c} className="px-3 md:px-4 py-2.5 align-top text-gray-700 border-t border-gray-100 bg-white group-even:bg-gray-50 group-hover:bg-[#FBF6E4]">
                        <Cell column={c} value={r[c]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
