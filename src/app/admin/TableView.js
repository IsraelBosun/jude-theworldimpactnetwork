"use client";

import { useMemo, useState } from "react";

const HIDDEN = new Set(["id"]);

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

export default function TableView({ table, rows }) {
  const [query, setQuery] = useState("");

  const columns = useMemo(() => {
    const keys = new Set();
    rows.forEach((r) => Object.keys(r).forEach((k) => keys.add(k)));
    // created_at last so the person's details come first.
    return [...keys]
      .filter((k) => !HIDDEN.has(k))
      .sort((a, b) => (a === "created_at") - (b === "created_at"));
  }, [rows]);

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
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, phone, city..."
          className="w-full sm:max-w-md rounded-2xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
        />
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {filtered.length === rows.length
              ? `${rows.length} rows`
              : `${filtered.length} of ${rows.length} rows`}
          </span>
          <button
            onClick={downloadCsv}
            disabled={!filtered.length}
            className="rounded-full bg-[#173574] text-white text-sm font-semibold px-5 py-2.5 disabled:opacity-50"
          >
            Download CSV
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-gray-500 py-16 text-center">No rows in this table yet.</p>
      ) : (
        <div className="overflow-auto rounded-2xl border border-gray-200 bg-white max-h-[70vh]">
          <table className="min-w-full text-sm">
            <thead className="bg-[#173574] text-white sticky top-0">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">#</th>
                {columns.map((c) => (
                  <th key={c} className="px-4 py-3 text-left font-semibold whitespace-nowrap capitalize">
                    {c.replace(/_/g, " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id ?? i} className="border-t border-gray-100 even:bg-gray-50 hover:bg-[#D4AF37]/10">
                  <td className="px-4 py-2.5 text-gray-400">{i + 1}</td>
                  {columns.map((c) => (
                    <td key={c} className="px-4 py-2.5 align-top max-w-xs">
                      {c === "email" && r[c] ? (
                        <a href={`mailto:${r[c]}`} className="text-[#173574] underline">{r[c]}</a>
                      ) : (
                        <span className="whitespace-pre-wrap break-words">{formatCell(c, r[c])}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
