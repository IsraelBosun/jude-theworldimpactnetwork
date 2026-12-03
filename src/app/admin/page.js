import Link from "next/link";
import { isAdmin } from "@/lib/adminAuth";
import { supabaseAdmin, ADMIN_TABLES, fetchAllRows, countRows } from "@/lib/supabaseAdmin";
import LoginForm from "./LoginForm";
import TableView from "./TableView";
import { logout } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

function Shell({ children }) {
  return <main className="min-h-screen bg-gray-100 px-4 sm:px-8 py-6 md:py-10">{children}</main>;
}

export default async function AdminPage({ searchParams }) {
  if (!(await isAdmin())) {
    return (
      <main className="min-h-screen bg-[#173574] flex items-center justify-center px-4">
        <LoginForm />
      </main>
    );
  }

  if (!supabaseAdmin) {
    return (
      <Shell>
        <p className="max-w-xl mx-auto bg-white rounded-2xl p-6 text-red-700">
          SUPABASE_SERVICE_ROLE_KEY is not set. Add it to .env.local (and to the Vercel
          project&apos;s environment variables), then restart the server.
        </p>
      </Shell>
    );
  }

  const { table: requested } = await searchParams;
  const active = ADMIN_TABLES.find((t) => t.name === requested) ?? ADMIN_TABLES[0];

  const [counts, rowsResult] = await Promise.all([
    Promise.all(ADMIN_TABLES.map((t) => countRows(t.name))),
    fetchAllRows(active.name).then(
      (rows) => ({ rows }),
      (err) => ({ error: err.message })
    ),
  ]);

  return (
    <Shell>
      <div className="max-w-7xl mx-auto">
        <header className="flex items-start justify-between gap-4 mb-6 md:mb-8">
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-bold text-[#173574]">TMMF Admin</h1>
            <p className="text-gray-500 text-xs md:text-sm">Everything people have submitted through the site.</p>
          </div>
          <form action={logout} className="shrink-0">
            <button className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:border-[#173574] hover:text-[#173574] active:scale-95 transition">
              Sign out
            </button>
          </form>
        </header>

        <nav className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3 mb-6 md:mb-8">
          {ADMIN_TABLES.map((t, i) => {
            const isActive = t.name === active.name;
            return (
              <Link
                key={t.name}
                href={`/admin?table=${t.name}`}
                scroll={false}
                className={`rounded-2xl p-3.5 md:p-4 border transition active:scale-[0.97] ${
                  isActive
                    ? "bg-[#173574] text-white border-[#173574] shadow-lg shadow-[#173574]/20"
                    : "bg-white text-[#173574] border-gray-200 hover:border-[#D4AF37]"
                }`}
              >
                <div className="text-[11px] md:text-xs uppercase tracking-wide opacity-75 leading-tight">{t.label}</div>
                <div className={`text-2xl md:text-3xl font-bold mt-1 ${isActive ? "text-[#D4AF37]" : ""}`}>{counts[i] ?? "n/a"}</div>
              </Link>
            );
          })}
        </nav>

        <h2 className="text-lg font-semibold text-[#173574] mb-1 md:mb-3">
          {active.label}{" "}
          <span className="hidden md:inline text-gray-400 font-normal text-sm">({active.name})</span>
        </h2>

        {rowsResult.error ? (
          <p className="bg-white rounded-2xl p-6 text-red-700">
            Could not load {active.name}: {rowsResult.error}
          </p>
        ) : (
          <TableView key={active.name} table={active.name} rows={rowsResult.rows} />
        )}
      </div>
    </Shell>
  );
}
