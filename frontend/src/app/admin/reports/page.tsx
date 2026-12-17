"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { UnauthorizedError, adminFetch, getToken, logout } from "@/lib/admin-api";

// ---------------- Data from the backend ----------------
type Report = {
  days: number;
  start: string;
  end: string;
  totals: {
    sales_count: number;
    sales_amount: number;
    received: number;
    pending: number;
    pieces_sold: number;
    pieces_added: number;
    customers: number;
  };
  daily: { day: string; amount: number; pieces: number; bills: number }[];
  top_products: { product_id: number | null; name: string; code: string | null; category: string | null; pieces: number; amount: number }[];
  top_customers: { customer_id: number; name: string | null; city: string | null; bills: number; amount: number; pending: number }[];
  categories: { category: string; pieces: number; amount: number }[];
  sources: { photo: number; voice: number; text: number };
};

const PERIODS = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "3 months" },
  { days: 365, label: "1 year" },
];

function rupees(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function shortDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

// For 3 months / 1 year, daily bars get too thin: group them into weeks or months
function groupDaily(daily: Report["daily"], days: number) {
  if (days <= 30) return daily.map((d) => ({ label: shortDate(d.day), ...d }));
  const groups = new Map<string, { label: string; amount: number; pieces: number; bills: number }>();
  for (const d of daily) {
    const date = new Date(d.day);
    let key: string;
    let label: string;
    if (days <= 90) {
      const monday = new Date(date);
      monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
      key = monday.toISOString().slice(0, 10);
      label = `Week of ${shortDate(key)}`;
    } else {
      key = `${date.getFullYear()}-${date.getMonth()}`;
      label = date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    }
    const g = groups.get(key) ?? { label, amount: 0, pieces: 0, bills: 0 };
    g.amount += d.amount;
    g.pieces += d.pieces;
    g.bills += d.bills;
    groups.set(key, g);
  }
  return [...groups.values()];
}

// =====================================================================
// Page
// =====================================================================
export default function ReportsPage() {
  const router = useRouter();
  const [days, setDays] = useState(30);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(
    async (period: number) => {
      setLoading(true);
      setError("");
      try {
        setReport(await adminFetch<Report>(`/admin/reports?days=${period}`));
      } catch (err) {
        if (err instanceof UnauthorizedError) router.replace("/admin/login");
        else setError(err instanceof Error ? err.message : "Could not load the report");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    load(days);
  }, [router, load, days]);

  function handleLogout() {
    logout();
    router.replace("/admin/login");
  }

  const t = report?.totals;
  const receivedShare = t && t.sales_amount > 0 ? Math.round((t.received / t.sales_amount) * 100) : 0;
  const entriesTotal = report ? report.sources.photo + report.sources.voice + report.sources.text : 0;

  return (
    <div>
      {/* ---------------- Top bar ---------------- */}
      <header className="sticky top-0 z-30 border-b border-sand/50 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <Image src="/images/logo/isi-logo.png" alt="ISI logo" width={40} height={40} className="rounded-full" />
            <div className="leading-tight">
              <p className="font-serif text-xl font-semibold">Owner Panel</p>
              <p className="text-xs text-ink/60">📊 Reports</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href="/admin" className="rounded-full border border-sand px-4 py-2 text-sm hover:border-terracotta">
              📦 Stock manager
            </a>
            <a href="/admin/entries" className="rounded-full border border-sand px-4 py-2 text-sm hover:border-terracotta">
              🤖 Smart entries
            </a>
            <a href="/admin/reminders" className="rounded-full border border-sand px-4 py-2 text-sm hover:border-terracotta">
              🔔 Reminders
            </a>
            <button
              onClick={handleLogout}
              className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream hover:bg-terracotta"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        {/* Title + period filter (one row above the charts) */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl">Sales report</h1>
            <p className="mt-1 text-sm text-ink/60">
              {report ? `${shortDate(report.start)} – ${shortDate(report.end)} · confirmed entries only` : "Loading…"}
            </p>
          </div>
          <div className="flex rounded-full border border-sand bg-white/80 p-1" role="tablist" aria-label="Time period">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                role="tab"
                aria-selected={days === p.days}
                onClick={() => setDays(p.days)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  days === p.days ? "bg-terracotta text-cream shadow" : "text-ink/70 hover:text-terracotta"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {loading && !report && <p className="mt-10 text-center text-ink/60">Loading report…</p>}

        {report && t && (
          <div className={loading ? "opacity-60 transition" : "transition"}>
            {/* ---------------- Headline numbers ---------------- */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="💰 Total sales" value={rupees(t.sales_amount)} note={`${t.sales_count} bills`} />
              <StatCard label="✅ Received" value={rupees(t.received)} note={`${receivedShare}% of sales`} />
              <StatCard label="⏳ Pending" value={rupees(t.pending)} note="Payments still to come" accent="text-terracotta" />
              <StatCard label="📦 Pieces sold" value={t.pieces_sold.toLocaleString("en-IN")} note={`${t.pieces_added.toLocaleString("en-IN")} added as new stock`} />
            </div>

            {t.sales_count === 0 && (
              <p className="mt-6 rounded-2xl bg-white/80 p-5 text-sm text-ink/60">
                No confirmed sales in this period yet. Add sales from <a href="/admin/entries" className="font-semibold text-terracotta underline">Smart entries</a> and they will show up here.
              </p>
            )}

            {/* ---------------- Sales over time ---------------- */}
            <SalesChart daily={report.daily} days={report.days} />

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {/* Top products */}
              <section className="rounded-2xl border border-sand/60 bg-white/80 p-5">
                <h2 className="font-serif text-2xl">🏆 Top products</h2>
                <p className="text-xs text-ink/55">By pieces sold</p>
                {report.top_products.length === 0 ? (
                  <p className="mt-4 text-sm text-ink/55">Nothing sold yet.</p>
                ) : (
                  <table className="mt-3 w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-ink/50">
                        <th className="py-2 font-medium">Product</th>
                        <th className="py-2 text-right font-medium">Pieces</th>
                        <th className="py-2 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.top_products.map((p, i) => (
                        <tr key={`${p.product_id}-${p.name}`} className="border-t border-sand/40">
                          <td className="py-2">
                            <span className="mr-2 text-ink/40">{i + 1}.</span>
                            {p.name}
                            {p.category && <span className="block pl-6 text-xs text-ink/50">{p.category}</span>}
                          </td>
                          <td className="py-2 text-right font-semibold tabular-nums">{p.pieces.toLocaleString("en-IN")}</td>
                          <td className="py-2 text-right tabular-nums text-ink/70">{p.amount ? rupees(p.amount) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              {/* Top customers */}
              <section className="rounded-2xl border border-sand/60 bg-white/80 p-5">
                <h2 className="font-serif text-2xl">🤝 Top customers</h2>
                <p className="text-xs text-ink/55">By amount bought · {t.customers} customers in total</p>
                {report.top_customers.length === 0 ? (
                  <p className="mt-4 text-sm text-ink/55">No customers yet.</p>
                ) : (
                  <table className="mt-3 w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-ink/50">
                        <th className="py-2 font-medium">Customer</th>
                        <th className="py-2 text-right font-medium">Bills</th>
                        <th className="py-2 text-right font-medium">Amount</th>
                        <th className="py-2 text-right font-medium">Pending</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.top_customers.map((c, i) => (
                        <tr key={c.customer_id} className="border-t border-sand/40">
                          <td className="py-2">
                            <span className="mr-2 text-ink/40">{i + 1}.</span>
                            {c.name ?? "Customer"}
                            {c.city && <span className="block pl-6 text-xs text-ink/50">{c.city}</span>}
                          </td>
                          <td className="py-2 text-right tabular-nums">{c.bills}</td>
                          <td className="py-2 text-right font-semibold tabular-nums">{rupees(c.amount)}</td>
                          <td className={`py-2 text-right tabular-nums ${c.pending > 0 ? "text-terracotta" : "text-ink/40"}`}>
                            {c.pending > 0 ? rupees(c.pending) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              {/* Categories */}
              <section className="rounded-2xl border border-sand/60 bg-white/80 p-5">
                <h2 className="font-serif text-2xl">🗂️ Sales by category</h2>
                <p className="text-xs text-ink/55">Pieces sold</p>
                {report.categories.length === 0 ? (
                  <p className="mt-4 text-sm text-ink/55">Nothing sold yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {report.categories.map((c) => {
                      const max = report.categories[0].pieces || 1;
                      return (
                        <div key={c.category} className="group" title={`${c.category}: ${c.pieces} pieces${c.amount ? `, ${rupees(c.amount)}` : ""}`}>
                          <div className="flex justify-between text-sm">
                            <span>{c.category}</span>
                            <span className="font-semibold tabular-nums">{c.pieces.toLocaleString("en-IN")}</span>
                          </div>
                          <div className="mt-1 h-2.5 rounded-full bg-sand-light/60">
                            <div
                              className="h-2.5 rounded-full bg-teal transition-all duration-700 group-hover:brightness-110"
                              style={{ width: `${Math.max(3, (c.pieces / max) * 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* How entries were made */}
              <section className="rounded-2xl border border-sand/60 bg-white/80 p-5">
                <h2 className="font-serif text-2xl">🤖 How entries were made</h2>
                <p className="text-xs text-ink/55">Sales + new stock, {entriesTotal} entries</p>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "📸 Bill photo", value: report.sources.photo },
                    { label: "🎤 Voice", value: report.sources.voice },
                    { label: "⌨️ Typed", value: report.sources.text },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl bg-cream p-3">
                      <p className="font-serif text-3xl">{s.value}</p>
                      <p className="text-xs text-ink/60">{s.label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-ink/55">
                  Every entry was read by AI and checked by you before stock changed.
                </p>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ---------------- Small pieces ----------------
function StatCard({ label, value, note, accent = "text-ink" }: { label: string; value: string; note: string; accent?: string }) {
  return (
    <div className="rounded-2xl border border-sand/60 bg-white/80 p-5">
      <p className="text-sm text-ink/60">{label}</p>
      <p className={`mt-1 font-serif text-4xl tabular-nums ${accent}`}>{value}</p>
      <p className="mt-1 text-xs text-ink/55">{note}</p>
    </div>
  );
}

// One-colour bar chart of sales amount, with a tooltip on hover/tap
function SalesChart({ daily, days }: { daily: Report["daily"]; days: number }) {
  const bars = groupDaily(daily, days);
  const max = Math.max(...bars.map((b) => b.amount), 1);
  const [active, setActive] = useState<number | null>(null);
  const shown = active !== null ? bars[active] : null;
  const labelEvery = Math.ceil(bars.length / 8); // keep the axis readable

  return (
    <section className="mt-6 rounded-2xl border border-sand/60 bg-white/80 p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl">📈 Sales over time</h2>
          <p className="text-xs text-ink/55">
            Amount per {days <= 30 ? "day" : days <= 90 ? "week" : "month"}
          </p>
        </div>
        {/* Tooltip area: shows the bar you point at */}
        <p className="min-h-[2.5rem] text-right text-sm" aria-live="polite">
          {shown ? (
            <>
              <span className="font-semibold">{shown.label}</span>
              <br />
              <span className="tabular-nums">
                {rupees(shown.amount)} · {shown.pieces} pcs · {shown.bills} bills
              </span>
            </>
          ) : (
            <span className="text-ink/45">Point at a bar to see details</span>
          )}
        </p>
      </div>

      <div className="mt-4 flex h-48 items-end gap-[2px] border-b border-sand" onMouseLeave={() => setActive(null)}>
        {bars.map((b, i) => (
          <button
            key={b.label}
            type="button"
            aria-label={`${b.label}: ${rupees(b.amount)}`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className="group flex h-full flex-1 items-end"
          >
            <span
              className={`block w-full rounded-t-[4px] transition-all duration-500 ${
                active === i ? "bg-terracotta-dark" : "bg-terracotta group-hover:bg-terracotta-dark"
              }`}
              style={{ height: b.amount > 0 ? `${Math.max(2, (b.amount / max) * 100)}%` : "0%" }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px] text-[10px] text-ink/45">
        {bars.map((b, i) => (
          <span key={b.label} className="flex-1 truncate text-center">
            {i % labelEvery === 0 ? b.label.replace("Week of ", "") : ""}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink/45">Highest: {rupees(max)}</p>
    </section>
  );
}