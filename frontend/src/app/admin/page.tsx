"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdminProduct, UnauthorizedError, adminFetch, getToken, logout } from "@/lib/admin-api";
import { CATEGORIES } from "@/lib/site";

function isLowStock(p: AdminProduct) {
  return p.current_stock <= p.low_stock_alert;
}

export default function AdminStockPage() {
  const router = useRouter();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [lowOnly, setLowOnly] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);

  // Load products (or send to login if not logged in)
  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    adminFetch<AdminProduct[]>("/admin/products")
      .then(setProducts)
      .catch((err) => {
        if (err instanceof UnauthorizedError) router.replace("/admin/login");
        else setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          (category === "all" || p.category_slug === category) &&
          (!lowOnly || isLowStock(p)) &&
          (!q || p.name.toLowerCase().includes(q) || (p.code ?? "").toLowerCase().includes(q))
      )
      .sort((a, b) => Number(isLowStock(b)) - Number(isLowStock(a))); // low stock first
  }, [products, query, category, lowOnly]);

  const lowCount = products.filter(isLowStock).length;
  const hiddenCount = products.filter((p) => !p.is_active).length;

  function handleLogout() {
    logout();
    router.replace("/admin/login");
  }

  function handleSaved(updated: AdminProduct) {
    setProducts((list) => list.map((p) => (p.id === updated.id ? updated : p)));
    setEditing(null);
  }

  return (
    <div>
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-sand/50 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <Image src="/images/logo/isi-logo.png" alt="ISI logo" width={40} height={40} className="rounded-full" />
            <div className="leading-tight">
              <p className="font-serif text-xl font-semibold">Owner Panel</p>
              <p className="text-xs text-ink/60">Stock manager</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/admin/entries"
              className="rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-cream hover:bg-terracotta-dark"
            >
              🤖 Smart entries
            </a>
            <a
              href="/admin/reminders"
              className="rounded-full bg-ochre-dark px-4 py-2 text-sm font-semibold text-cream hover:bg-ochre"
            >
              🔔 Reminders
            </a>
            <a
              href="/admin/reports"
              className="rounded-full bg-teal px-4 py-2 text-sm font-semibold text-cream hover:brightness-110"
            >
              📊 Reports
            </a>
            <a href="/" target="_blank" className="rounded-full border border-sand px-4 py-2 text-sm hover:border-terracotta">
              View website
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
        {/* Quick link to smart entries */}
        <a
          href="/admin/entries"
          className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-terracotta/40 bg-white/80 p-5 transition hover:border-terracotta"
        >
          <div>
            <p className="font-serif text-2xl">Add a sale or new stock</p>
            <p className="text-sm text-ink/60">
              📸 Upload a bill · 🎤 Speak · ⌨️ Type. The AI fills it in, and you check and confirm.
            </p>
          </div>
          <span className="rounded-full bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream">Open Smart entries →</span>
        </a>

        {/* Quick link to reminders */}
        <a
          href="/admin/reminders"
          className="-mt-4 mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-ochre/50 bg-white/80 p-5 transition hover:border-ochre-dark"
        >
          <div>
            <p className="font-serif text-2xl">🔔 Today&apos;s reminders</p>
            <p className="text-sm text-ink/60">
              📦 Low stock · 💰 Payments due · 🔁 Customers to call back, with one-tap WhatsApp messages.
            </p>
          </div>
          <span className="rounded-full bg-ochre-dark px-5 py-2.5 text-sm font-semibold text-cream">Open Reminders →</span>
        </a>

        {/* Summary cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-sand/60 bg-white/70 p-5">
            <p className="text-sm text-ink/60">Total products</p>
            <p className="mt-1 font-serif text-4xl">{products.length}</p>
          </div>
          <button
            onClick={() => setLowOnly((v) => !v)}
            className={`rounded-2xl border p-5 text-left transition ${
              lowOnly ? "border-red-400 bg-red-50" : "border-sand/60 bg-white/70 hover:border-red-300"
            }`}
          >
            <p className="text-sm text-ink/60">Low stock {lowOnly ? "(showing only these)" : "(tap to filter)"}</p>
            <p className="mt-1 font-serif text-4xl text-red-700">{lowCount}</p>
          </button>
          <div className="rounded-2xl border border-sand/60 bg-white/70 p-5">
            <p className="text-sm text-ink/60">Hidden from website</p>
            <p className="mt-1 font-serif text-4xl">{hiddenCount}</p>
          </div>
        </div>

        {/* Search + category */}
        <div className="mt-8 flex flex-col gap-3 md:flex-row">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or code (e.g. WP-07)"
            className="flex-1 rounded-full border border-sand bg-white/80 px-5 py-3 text-sm outline-none focus:border-terracotta"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-full border border-sand bg-white/80 px-5 py-3 text-sm outline-none focus:border-terracotta"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* List */}
        {loading && <p className="mt-10 text-center text-ink/60">Loading products…</p>}
        {error && <p className="mt-10 rounded-xl bg-red-50 p-4 text-center text-red-700">{error}</p>}

        {!loading && !error && (
          <>
            <p className="mt-6 text-sm text-ink/60">{filtered.length} products</p>
            <div className="mt-3 space-y-3">
              {filtered.map((p) => {
                const low = isLowStock(p);
                return (
                  <div
                    key={p.id}
                    className={`flex flex-wrap items-center gap-4 rounded-2xl border p-3 ${
                      low ? "border-red-300 bg-red-50/70" : "border-sand/50 bg-white/70"
                    } ${p.is_active ? "" : "opacity-60"}`}
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-light">
                      {p.image_url && (
                        <Image src={p.image_url} alt={p.name} fill sizes="56px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-ink/60">
                        {p.category}
                        {p.size ? ` · ${p.size}` : ""}
                        {!p.is_active && " · Hidden from website"}
                      </p>
                    </div>
                    <div className="w-32 text-sm">
                      <p className="text-xs text-ink/50">Rate</p>
                      <p className="font-semibold">{p.price ? `₹${p.price} / ${p.unit}` : "—"}</p>
                    </div>
                    <div className="w-24 text-sm">
                      <p className="text-xs text-ink/50">Stock</p>
                      <p className={`font-semibold ${low ? "text-red-700" : ""}`}>{p.current_stock}</p>
                      <p className="text-[11px] text-ink/50">alert at {p.low_stock_alert}</p>
                    </div>
                    <button
                      onClick={() => setEditing(p)}
                      className="rounded-full border border-ink px-4 py-1.5 text-sm font-medium hover:bg-ink hover:text-cream"
                    >
                      Edit
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {editing && (
        <EditProductModal product={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
    </div>
  );
}

// ---------------- Edit popup ----------------
function EditProductModal({
  product,
  onClose,
  onSaved,
}: {
  product: AdminProduct;
  onClose: () => void;
  onSaved: (p: AdminProduct) => void;
}) {
  const [form, setForm] = useState({
    name: product.name,
    size: product.size ?? "",
    price: product.price ?? "",
    unit: product.unit,
    current_stock: String(product.current_stock),
    low_stock_alert: String(product.low_stock_alert),
    description: product.description ?? "",
  });
  const [isActive, setIsActive] = useState(product.is_active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function adjustStock(amount: number) {
    setForm((f) => ({ ...f, current_stock: String(Math.max(0, Number(f.current_stock || 0) + amount)) }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await adminFetch<AdminProduct>(`/admin/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name,
          size: form.size,
          price: form.price === "" ? null : form.price,
          unit: form.unit,
          current_stock: Number(form.current_stock),
          low_stock_alert: Number(form.low_stock_alert),
          description: form.description,
          is_active: isActive,
        }),
      });
      onSaved(updated);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        window.location.href = "/admin/login";
        return;
      }
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-sand bg-cream px-3 py-2.5 text-sm outline-none focus:border-terracotta";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={onClose}>
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-cream p-6 shadow-2xl"
      >
        <div className="flex items-start gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand-light">
            {product.image_url && (
              <Image src={product.image_url} alt={product.name} fill sizes="64px" className="object-cover" />
            )}
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-terracotta">{product.category}</p>
            <h2 className="font-serif text-2xl leading-tight">Edit product</h2>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium sm:col-span-2">
            Name
            <input value={form.name} onChange={setField("name")} required className={inputClass} />
          </label>

          <label className="text-sm font-medium">
            Rate (₹) – private
            <input type="number" min="0" step="0.01" value={form.price} onChange={setField("price")} placeholder="e.g. 85" className={inputClass} />
          </label>
          <label className="text-sm font-medium">
            Unit
            <input value={form.unit} onChange={setField("unit")} required placeholder="piece / kg / set" className={inputClass} />
          </label>

          <label className="text-sm font-medium sm:col-span-2">
            Current stock
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                min="0"
                value={form.current_stock}
                onChange={setField("current_stock")}
                required
                className={`${inputClass} mt-0 flex-1`}
              />
              {[-10, 10, 50].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => adjustStock(n)}
                  className="rounded-xl border border-sand px-3 text-sm hover:border-terracotta"
                >
                  {n > 0 ? `+${n}` : n}
                </button>
              ))}
            </div>
          </label>

          <label className="text-sm font-medium">
            Low-stock alert at
            <input type="number" min="0" value={form.low_stock_alert} onChange={setField("low_stock_alert")} required className={inputClass} />
          </label>
          <label className="text-sm font-medium">
            Size
            <input value={form.size} onChange={setField("size")} placeholder="e.g. 12x12 inch" className={inputClass} />
          </label>

          <label className="text-sm font-medium sm:col-span-2">
            Description (shown on website)
            <textarea value={form.description} onChange={setField("description")} rows={3} className={inputClass} />
          </label>

          <label className="flex items-center gap-3 text-sm font-medium sm:col-span-2">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-5 w-5 accent-terracotta" />
            Show this product on the website
          </label>
        </div>

        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-full border border-ink px-5 py-2.5 text-sm font-medium">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-cream hover:bg-terracotta-dark disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}