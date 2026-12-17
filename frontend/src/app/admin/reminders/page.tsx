"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  PaymentReminder,
  Reminders,
  RepeatOrderReminder,
  UnauthorizedError,
  adminFetch,
  getToken,
  logout,
} from "@/lib/admin-api";

const LOW_STOCK_PREVIEW = 20; // how many low-stock items to show before "Show all"

// ---------------- Helpers ----------------
function rupees(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// Turns "98765 43210" or "+91-9876543210" into "919876543210" for WhatsApp
function waNumber(phone: string | null) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return null;
}

function waLink(phone: string | null, message: string) {
  const number = waNumber(phone);
  const text = encodeURIComponent(message);
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
}

function paymentMessage(p: PaymentReminder) {
  const name = p.customer_name ? `${p.customer_name}` : "ji";
  const bill = p.bill_number ? ` (Bill no. ${p.bill_number})` : "";
  const amount = p.amount_due !== null ? ` ${rupees(p.amount_due)} ka` : "";
  return (
    `Namaste ${name} 🙏\n` +
    `Indian Silicon Industry (ISI) se baat kar rahe hain.\n` +
    `Aapka${amount} payment${bill} abhi baaki hai.\n` +
    `Kripya jab suvidha ho, clear kar dein. Dhanyavaad! 😊`
  );
}

function repeatMessage(r: RepeatOrderReminder) {
  const name = r.name ? `${r.name}` : "ji";
  const items = r.last_items.length ? `\nPichli baar aapne ${r.last_items.slice(0, 3).join(", ")} liya tha.` : "";
  return (
    `Namaste ${name} 🙏\n` +
    `Indian Silicon Industry (ISI) se baat kar rahe hain.${items}\n` +
    `Kya aapko naya stock chahiye? Order ke liye bas reply karein.\n` +
    `Dhanyavaad! 😊`
  );
}

// =====================================================================
// Page
// =====================================================================
export default function RemindersPage() {
  const router = useRouter();
  const [data, setData] = useState<Reminders | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showAllStock, setShowAllStock] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await adminFetch<Reminders>("/admin/reminders"));
    } catch (err) {
      if (err instanceof UnauthorizedError) router.replace("/admin/login");
      else setError(err instanceof Error ? err.message : "Could not load reminders");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    load();
  }, [router, load]);

  function handleLogout() {
    logout();
    router.replace("/admin/login");
  }

  async function markPaid(entryId: number, amount?: number) {
    setError("");
    setMessage("");
    try {
      const res = await adminFetch<{ payment_status: string }>(`/admin/reminders/payments/${entryId}/mark-paid`, {
        method: "POST",
        body: JSON.stringify(amount ? { amount } : {}),
      });
      setMessage(res.payment_status === "paid" ? "✅ Marked as fully paid." : "✅ Part payment saved.");
      await load();
    } catch (err) {
      if (err instanceof UnauthorizedError) router.replace("/admin/login");
      else setError(err instanceof Error ? err.message : "Could not save payment");
    }
  }

  const lowStock = data?.low_stock ?? [];
  const payments = data?.payments ?? [];
  const repeats = data?.repeat_orders ?? [];
  const outOfStock = lowStock.filter((p) => p.out_of_stock).length;
  const totalDue = payments.reduce((sum, p) => sum + (p.amount_due ?? 0), 0);
  const visibleStock = showAllStock ? lowStock : lowStock.slice(0, LOW_STOCK_PREVIEW);

  const stockShareText =
    "ISI – Low stock list 📦\n" +
    lowStock
      .slice(0, 60)
      .map((p) => `• ${p.name}${p.code ? ` (${p.code})` : ""}: ${p.current_stock} left`)
      .join("\n");

  return (
    <div>
      {/* ---------------- Top bar ---------------- */}
      <header className="sticky top-0 z-30 border-b border-sand/50 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <Image src="/images/logo/isi-logo.png" alt="ISI logo" width={40} height={40} className="rounded-full" />
            <div className="leading-tight">
              <p className="font-serif text-xl font-semibold">Owner Panel</p>
              <p className="text-xs text-ink/60">🔔 Reminders</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href="/admin" className="rounded-full border border-sand px-4 py-2 text-sm hover:border-terracotta">
              📦 Stock manager
            </a>
            <a
              href="/admin/entries"
              className="rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-cream hover:bg-terracotta-dark"
            >
              🤖 Smart entries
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-4xl">Today&apos;s reminders</h1>
            <p className="mt-1 text-sm text-ink/60">
              Payments are marked overdue after {data?.settings.payment_grace_days ?? 7} days. Customers show up here if
              they haven&apos;t bought for {data?.settings.reorder_days ?? 15} days.
            </p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="rounded-full border border-ink px-5 py-2 text-sm font-semibold hover:bg-ink hover:text-cream disabled:opacity-50"
          >
            {loading ? "Refreshing…" : "🔄 Refresh"}
          </button>
        </div>

        {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {message && <p className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{message}</p>}

        {/* ---------------- Summary cards ---------------- */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <a href="#payments" className="rounded-2xl border border-sand/60 bg-white/80 p-5 transition hover:-translate-y-0.5 hover:border-terracotta">
            <p className="text-sm text-ink/60">💰 Payments due</p>
            <p className="mt-1 font-serif text-4xl text-terracotta">{payments.length}</p>
            <p className="text-xs text-ink/60">Total pending: {rupees(totalDue)}</p>
          </a>
          <a href="#repeat" className="rounded-2xl border border-sand/60 bg-white/80 p-5 transition hover:-translate-y-0.5 hover:border-teal">
            <p className="text-sm text-ink/60">🔁 Customers to call back</p>
            <p className="mt-1 font-serif text-4xl text-teal">{repeats.length}</p>
            <p className="text-xs text-ink/60">No purchase for {data?.settings.reorder_days ?? 15}+ days</p>
          </a>
          <a href="#stock" className="rounded-2xl border border-sand/60 bg-white/80 p-5 transition hover:-translate-y-0.5 hover:border-ochre-dark">
            <p className="text-sm text-ink/60">📦 Low stock</p>
            <p className="mt-1 font-serif text-4xl text-ochre-dark">{lowStock.length}</p>
            <p className="text-xs text-ink/60">{outOfStock} completely out of stock</p>
          </a>
        </div>

        {loading && !data && <p className="mt-10 text-center text-ink/60">Loading reminders…</p>}

        {data && (
          <>
            {/* ---------------- Payments ---------------- */}
            <section id="payments" className="mt-10 scroll-mt-24">
              <h2 className="font-serif text-3xl">💰 Payments due</h2>
              {payments.length === 0 ? (
                <p className="mt-3 rounded-2xl bg-white/70 p-5 text-sm text-ink/60">🎉 No pending payments. All clear!</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {payments.map((p) => (
                    <PaymentCard key={p.entry_id} payment={p} onMarkPaid={markPaid} />
                  ))}
                </div>
              )}
            </section>

            {/* ---------------- Repeat orders ---------------- */}
            <section id="repeat" className="mt-10 scroll-mt-24">
              <h2 className="font-serif text-3xl">🔁 Customers to call back</h2>
              {repeats.length === 0 ? (
                <p className="mt-3 rounded-2xl bg-white/70 p-5 text-sm text-ink/60">
                  👍 Every customer has bought something in the last {data.settings.reorder_days} days.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {repeats.map((r) => (
                    <div key={r.customer_id} className="rounded-2xl border border-teal/30 bg-white/80 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-semibold">{r.name ?? "Customer"}</p>
                          <p className="text-sm text-ink/60">
                            {r.city ?? "—"} · {r.phone ?? "no phone saved"}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">
                          {r.days_since} days ago
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-ink/70">
                        Last bought on {formatDate(r.last_purchase_at)}
                        {r.last_items.length > 0 && `: ${r.last_items.slice(0, 3).join(", ")}`}
                      </p>
                      <a
                        href={waLink(r.phone, repeatMessage(r))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-block rounded-full bg-[#25D366] px-5 py-2 text-sm font-semibold text-white hover:brightness-95"
                      >
                        💬 Send reminder on WhatsApp
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ---------------- Low stock ---------------- */}
            <section id="stock" className="mt-10 scroll-mt-24">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-3xl">📦 Low stock</h2>
                {lowStock.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={waLink(null, stockShareText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:brightness-95"
                    >
                      💬 Share list on WhatsApp
                    </a>
                    <a href="/admin" className="rounded-full border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-cream">
                      ✏️ Update stock
                    </a>
                  </div>
                )}
              </div>

              {lowStock.length === 0 ? (
                <p className="mt-3 rounded-2xl bg-white/70 p-5 text-sm text-ink/60">✅ All products have enough stock.</p>
              ) : (
                <>
                  <div className="mt-4 overflow-hidden rounded-2xl border border-sand/60 bg-white/80">
                    {visibleStock.map((p, i) => (
                      <div
                        key={p.product_id}
                        className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3 ${i > 0 ? "border-t border-sand/40" : ""}`}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{p.name}</p>
                          <p className="text-xs text-ink/60">{p.category ?? "—"}</p>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-ink/50">alert at {p.low_stock_alert}</span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              p.out_of_stock ? "bg-red-100 text-red-700" : "bg-ochre/15 text-ochre-dark"
                            }`}
                          >
                            {p.out_of_stock ? "Out of stock" : `${p.current_stock} ${p.unit ?? ""} left`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {lowStock.length > LOW_STOCK_PREVIEW && (
                    <button
                      onClick={() => setShowAllStock((v) => !v)}
                      className="mt-4 rounded-full border border-ink px-6 py-2 text-sm font-semibold hover:bg-ink hover:text-cream"
                    >
                      {showAllStock ? "Show less" : `Show all ${lowStock.length}`}
                    </button>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

// ---------------- One payment card ----------------
function PaymentCard({
  payment: p,
  onMarkPaid,
}: {
  payment: PaymentReminder;
  onMarkPaid: (entryId: number, amount?: number) => Promise<void>;
}) {
  const [partOpen, setPartOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(value?: number) {
    setBusy(true);
    await onMarkPaid(p.entry_id, value);
    setBusy(false);
    setPartOpen(false);
    setAmount("");
  }

  return (
    <div className={`rounded-2xl border bg-white/80 p-5 ${p.overdue ? "border-red-300" : "border-sand/60"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold">{p.customer_name ?? "Customer"}</p>
          <p className="text-sm text-ink/60">
            {p.city ?? "—"} · {p.phone ?? "no phone saved"}
          </p>
          <p className="mt-1 text-sm text-ink/60">
            Bill {p.bill_number ?? "—"} · {formatDate(p.bill_date)} · {p.days_since_sale ?? 0} days ago
          </p>
        </div>
        <div className="text-right">
          <p className="font-serif text-3xl text-terracotta">{rupees(p.amount_due)}</p>
          <p className="text-xs text-ink/60">
            {p.payment_status === "partial" ? `Paid so far ${rupees(p.amount_paid)} of ${rupees(p.total_amount)}` : "Not paid yet"}
          </p>
          {p.overdue && (
            <span className="mt-1 inline-block rounded-full bg-red-100 px-3 py-0.5 text-xs font-semibold text-red-700">⏰ Overdue</span>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a
          href={waLink(p.phone, paymentMessage(p))}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#25D366] px-5 py-2 text-sm font-semibold text-white hover:brightness-95"
        >
          💬 Send payment reminder
        </a>
        <button
          disabled={busy}
          onClick={() => {
            if (window.confirm("Mark this bill as fully paid?")) run();
          }}
          className="rounded-full bg-moss px-5 py-2 text-sm font-semibold text-cream hover:brightness-95 disabled:opacity-50"
        >
          ✅ Fully paid
        </button>
        <button
          disabled={busy}
          onClick={() => setPartOpen((v) => !v)}
          className="rounded-full border border-ink px-5 py-2 text-sm font-semibold hover:bg-ink hover:text-cream disabled:opacity-50"
        >
          ➕ Part payment
        </button>
      </div>

      {partOpen && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount received (₹)"
            className="w-48 rounded-xl border border-sand bg-cream px-3 py-2 text-sm outline-none focus:border-terracotta"
          />
          <button
            disabled={busy || !(Number(amount) > 0)}
            onClick={() => run(Number(amount))}
            className="rounded-full bg-terracotta px-5 py-2 text-sm font-semibold text-cream disabled:opacity-50"
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
}