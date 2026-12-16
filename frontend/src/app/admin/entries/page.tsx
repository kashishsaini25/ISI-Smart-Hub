"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AdminProduct,
  Entry,
  UnauthorizedError,
  adminFetch,
  adminUpload,
  getToken,
  logout,
} from "@/lib/admin-api";

type EntryType = "sale" | "stock_in";
type Mode = "photo" | "voice" | "text";
type StatusTab = "pending_review" | "confirmed" | "cancelled";

const STATUS_TABS: { value: StatusTab; label: string }[] = [
  { value: "pending_review", label: "Waiting for review" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

const inputClass =
  "w-full rounded-xl border border-sand bg-cream px-3 py-2.5 text-sm outline-none focus:border-terracotta disabled:opacity-70";

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// =====================================================================
// Page
// =====================================================================
export default function SmartEntriesPage() {
  const router = useRouter();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [tab, setTab] = useState<StatusTab>("pending_review");
  const [selected, setSelected] = useState<Entry | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleAuthError = useCallback(
    (err: unknown) => {
      if (err instanceof UnauthorizedError) {
        router.replace("/admin/login");
        return true;
      }
      return false;
    },
    [router]
  );

  const loadEntries = useCallback(
    async (status: StatusTab) => {
      setLoadingList(true);
      try {
        setEntries(await adminFetch<Entry[]>(`/admin/entries?status=${status}`));
      } catch (err) {
        if (!handleAuthError(err)) setError(err instanceof Error ? err.message : "Could not load entries");
      } finally {
        setLoadingList(false);
      }
    },
    [handleAuthError]
  );

  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    adminFetch<AdminProduct[]>("/admin/products")
      .then(setProducts)
      .catch((err) => {
        if (!handleAuthError(err)) setError(err instanceof Error ? err.message : "Could not load products");
      });
  }, [router, handleAuthError]);

  useEffect(() => {
    if (getToken()) loadEntries(tab);
  }, [tab, loadEntries]);

  function handleCreated(entry: Entry) {
    setMessage("");
    setSelected(entry);
    if (tab !== "pending_review") setTab("pending_review");
    else loadEntries("pending_review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDone(text: string) {
    setSelected(null);
    setMessage(text);
    loadEntries(tab);
    // refresh stock numbers shown in the product list
    adminFetch<AdminProduct[]>("/admin/products").then(setProducts).catch(() => undefined);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleLogout() {
    logout();
    router.replace("/admin/login");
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
              <p className="text-xs text-ink/60">Smart entries · AI bills, voice and typing</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href="/admin" className="rounded-full border border-sand px-4 py-2 text-sm hover:border-terracotta">
              Stock manager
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

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        {message && (
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-green-300 bg-green-50 p-4 text-green-800">
            <p>{message}</p>
            <button onClick={() => setMessage("")} className="text-sm underline">
              Close
            </button>
          </div>
        )}
        {error && <p className="rounded-2xl bg-red-50 p-4 text-red-700">{error}</p>}

        {selected ? (
          <ReviewPanel
            key={selected.id}
            entry={selected}
            products={products}
            onClose={() => setSelected(null)}
            onDone={handleDone}
          />
        ) : (
          <NewEntryCard onCreated={handleCreated} />
        )}

        {/* Entries list */}
        <section>
          <h2 className="font-serif text-3xl">All entries</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {STATUS_TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => setTab(t.value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  tab === t.value ? "bg-ink text-cream" : "border border-sand bg-white/70 hover:border-terracotta"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loadingList ? (
            <p className="mt-6 text-ink/60">Loading…</p>
          ) : entries.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-sand p-6 text-center text-ink/60">
              Nothing here yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => {
                    setMessage("");
                    setSelected(entry);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex w-full flex-wrap items-center gap-4 rounded-2xl border border-sand/50 bg-white/70 p-4 text-left transition hover:border-terracotta"
                >
                  <TypeBadge type={entry.entry_type} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {entry.entry_type === "sale" ? entry.customer?.name || "Customer not given" : "Stock added"}
                      {entry.bill_number ? ` · Bill ${entry.bill_number}` : ""}
                    </p>
                    <p className="text-xs text-ink/60">
                      #{entry.id} · {entry.items.length} item{entry.items.length === 1 ? "" : "s"} · via{" "}
                      {entry.source === "photo" ? "📸 photo" : entry.source === "voice" ? "🎤 voice" : "⌨️ typing"} ·{" "}
                      {formatDateTime(entry.created_at)}
                    </p>
                  </div>
                  {entry.payment_status && entry.entry_type === "sale" && <PaymentBadge status={entry.payment_status} />}
                  <span className="text-sm text-terracotta">Open →</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

// =====================================================================
// Small badges
// =====================================================================
function TypeBadge({ type }: { type: EntryType }) {
  return type === "sale" ? (
    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">🔻 Sale</span>
  ) : (
    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">🔺 Stock in</span>
  );
}

function PaymentBadge({ status }: { status: "paid" | "unpaid" | "partial" }) {
  const styles = {
    paid: "bg-green-100 text-green-800",
    unpaid: "bg-amber-100 text-amber-800",
    partial: "bg-blue-100 text-blue-800",
  };
  const labels = { paid: "Paid", unpaid: "Unpaid", partial: "Partly paid" };
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>{labels[status]}</span>;
}

function ConfidenceBadge({ value, hasProduct }: { value: number | null; hasProduct: boolean }) {
  if (!hasProduct) return <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">Choose product</span>;
  if (value === null) return null;
  if (value >= 0.95) return <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-700">Sure</span>;
  if (value >= 0.75) return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Please check</span>;
  return <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">Unsure</span>;
}

// =====================================================================
// New entry: photo / voice / typing
// =====================================================================
type SpeechResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

function NewEntryCard({ onCreated }: { onCreated: (entry: Entry) => void }) {
  const [entryType, setEntryType] = useState<EntryType>("sale");
  const [mode, setMode] = useState<Mode>("photo");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [speechSupported, setSpeechSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState("hi-IN");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const w = window as unknown as SpeechWindow;
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => recognitionRef.current?.stop();
  }, []);

  function startListening() {
    const w = window as unknown as SpeechWindow;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    const startText = text ? `${text} ` : "";
    recognition.onresult = (event) => {
      let spoken = "";
      for (let i = 0; i < event.results.length; i++) spoken += event.results[i][0].transcript;
      setText(startText + spoken);
    };
    recognition.onerror = (event) => {
      setError(
        event.error === "not-allowed"
          ? "Microphone is blocked. Allow the mic for this site in the browser, then try again."
          : `Voice problem: ${event.error}. Please try again.`
      );
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setError("");
    recognition.start();
    setListening(true);
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  async function readWithAI() {
    setBusy(true);
    setError("");
    try {
      let entry: Entry;
      if (mode === "photo") {
        if (!file) throw new Error("Please choose a bill photo or PDF first.");
        const form = new FormData();
        form.append("file", file);
        form.append("entry_type", entryType);
        entry = await adminUpload<Entry>("/admin/entries/from-file", form);
      } else {
        if (listening) stopListening();
        if (text.trim().length < 3) throw new Error("Please speak or type the details first.");
        entry = await adminFetch<Entry>(`/admin/entries/from-text?source=${mode === "voice" ? "voice" : "text"}`, {
          method: "POST",
          body: JSON.stringify({ text: text.trim(), entry_type: entryType }),
        });
      }
      setFile(null);
      setText("");
      onCreated(entry);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        window.location.href = "/admin/login";
        return;
      }
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const modes: { value: Mode; label: string }[] = [
    { value: "photo", label: "📸 Photo / PDF" },
    { value: "voice", label: "🎤 Speak" },
    { value: "text", label: "⌨️ Type" },
  ];

  return (
    <section className="rounded-3xl border border-sand/60 bg-white/70 p-6 shadow-sm">
      <h2 className="font-serif text-3xl">New entry</h2>
      <p className="mt-1 text-sm text-ink/60">
        The AI reads it first. Nothing changes in stock until you check and confirm.
      </p>

      {/* Sale / Stock in */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
        <button
          onClick={() => setEntryType("sale")}
          className={`rounded-2xl border-2 p-3 text-left transition ${
            entryType === "sale" ? "border-red-400 bg-red-50" : "border-sand hover:border-red-300"
          }`}
        >
          <p className="font-semibold">🔻 Sale</p>
          <p className="text-xs text-ink/60">Bill to a customer · stock goes down</p>
        </button>
        <button
          onClick={() => setEntryType("stock_in")}
          className={`rounded-2xl border-2 p-3 text-left transition ${
            entryType === "stock_in" ? "border-green-400 bg-green-50" : "border-sand hover:border-green-300"
          }`}
        >
          <p className="font-semibold">🔺 Stock in</p>
          <p className="text-xs text-ink/60">Made or bought · stock goes up</p>
        </button>
      </div>

      {/* Mode tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {modes.map((m) => (
          <button
            key={m.value}
            onClick={() => {
              setMode(m.value);
              setError("");
            }}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              mode === m.value ? "bg-terracotta text-cream" : "border border-sand hover:border-terracotta"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {mode === "photo" && (
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand bg-cream p-8 text-center hover:border-terracotta">
            <span className="text-4xl">📄</span>
            <span className="font-medium">{file ? file.name : "Tap to choose a bill photo or PDF"}</span>
            <span className="text-xs text-ink/60">Printed or handwritten · JPG, PNG, HEIC or PDF · max 10 MB</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        )}

        {mode === "voice" && (
          <div className="space-y-3">
            {!speechSupported ? (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                Voice typing isn&apos;t supported in this browser. Please use Google Chrome, or use the Type option.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={listening ? stopListening : startListening}
                  className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl text-white shadow-lg transition ${
                    listening ? "animate-pulse bg-red-600" : "bg-terracotta hover:bg-terracotta-dark"
                  }`}
                  aria-label={listening ? "Stop listening" : "Start speaking"}
                >
                  {listening ? "■" : "🎤"}
                </button>
                <div>
                  <p className="font-medium">{listening ? "Listening… tap ■ when done" : "Tap the mic and speak"}</p>
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    disabled={listening}
                    className="mt-1 rounded-lg border border-sand bg-cream px-2 py-1 text-sm"
                  >
                    <option value="hi-IN">Hindi / Hinglish</option>
                    <option value="en-IN">English (India)</option>
                  </select>
                </div>
              </div>
            )}
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Your words appear here. You can fix any word before reading with AI."
              className={inputClass}
            />
            <p className="text-xs text-ink/60">
              Example: &quot;Ramesh ji Rohtak, 50 piece WP-07, 2 drum release agent, payment baaki&quot;
            </p>
          </div>
        )}

        {mode === "text" && (
          <div className="space-y-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Type in Hindi, English or Hinglish…"
              className={inputClass}
            />
            <p className="text-xs text-ink/60">
              Example: &quot;aaj factory me 200 piece WP-03 aur 100 piece OT-05 bane&quot;
            </p>
          </div>
        )}
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button
        onClick={readWithAI}
        disabled={busy}
        className="mt-6 w-full rounded-full bg-terracotta py-3.5 font-semibold text-cream transition hover:bg-terracotta-dark disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {busy ? "AI is reading… (can take up to a minute)" : "Read with AI"}
      </button>
    </section>
  );
}

// =====================================================================
// Review panel: check, correct, confirm / discard / undo
// =====================================================================
type DraftItem = {
  key: string;
  raw_description: string;
  product_id: string;
  quantity: string;
  unit: string;
  rate: string;
  confidence: number | null;
};

function toDraftItems(entry: Entry): DraftItem[] {
  return entry.items.map((item) => ({
    key: `item-${item.id}`,
    raw_description: item.raw_description,
    product_id: item.product_id ? String(item.product_id) : "",
    quantity: String(item.quantity),
    unit: item.unit ?? "",
    rate: item.rate ?? "",
    confidence: item.match_confidence === null ? null : Number(item.match_confidence),
  }));
}

function ReviewPanel({
  entry,
  products,
  onClose,
  onDone,
}: {
  entry: Entry;
  products: AdminProduct[];
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const readOnly = entry.status !== "pending_review";
  const [entryType, setEntryType] = useState<EntryType>(entry.entry_type);
  const [billNumber, setBillNumber] = useState(entry.bill_number ?? "");
  const [billDate, setBillDate] = useState(entry.bill_date ?? "");
  const [paymentStatus, setPaymentStatus] = useState(entry.payment_status ?? "");
  const [amountPaid, setAmountPaid] = useState(entry.amount_paid ?? "0");
  const [totalAmount, setTotalAmount] = useState(entry.total_amount ?? "");
  const [customer, setCustomer] = useState({
    name: entry.customer?.name ?? "",
    phone: entry.customer?.phone ?? "",
    city: entry.customer?.city ?? "",
    gstin: entry.customer?.gstin ?? "",
  });
  const [items, setItems] = useState<DraftItem[]>(() => toDraftItems(entry));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const productsById = useMemo(() => new Map(products.map((p) => [String(p.id), p])), [products]);
  const categories = useMemo(() => {
    const groups = new Map<string, AdminProduct[]>();
    for (const p of products) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
    return [...groups.entries()];
  }, [products]);

  const isSale = entryType === "sale";

  function updateItem(key: string, changes: Partial<DraftItem>) {
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  }

  function chooseProduct(key: string, productId: string) {
    const product = productsById.get(productId);
    setItems((list) =>
      list.map((item) =>
        item.key === key
          ? { ...item, product_id: productId, unit: item.unit || product?.unit || "", confidence: 1 }
          : item
      )
    );
  }

  function addItem() {
    setItems((list) => [
      ...list,
      { key: `new-${Date.now()}`, raw_description: "", product_id: "", quantity: "1", unit: "", rate: "", confidence: null },
    ]);
  }

  function removeItem(key: string) {
    setItems((list) => list.filter((item) => item.key !== key));
  }

  async function handleConfirm() {
    setError("");
    if (items.length === 0) return setError("Add at least one item.");
    for (const item of items) {
      if (!item.product_id) return setError("Please choose the product for every line (red ones).");
      if (!Number(item.quantity) || Number(item.quantity) <= 0) return setError("Every quantity must be more than 0.");
    }

    setBusy(true);
    try {
      const body = {
        entry_type: entryType,
        bill_number: billNumber.trim() || null,
        bill_date: billDate || null,
        payment_status: isSale && paymentStatus ? paymentStatus : null,
        amount_paid: amountPaid === "" ? "0" : amountPaid,
        total_amount: totalAmount === "" ? null : totalAmount,
        customer: isSale ? customer : null,
        items: items.map((item) => {
          const product = productsById.get(item.product_id);
          return {
            raw_description: item.raw_description.trim() || product?.name || "item",
            product_id: Number(item.product_id),
            quantity: Number(item.quantity),
            unit: item.unit.trim() || null,
            rate: item.rate === "" ? null : item.rate,
          };
        }),
      };
      await adminFetch<Entry>(`/admin/entries/${entry.id}/confirm`, { method: "POST", body: JSON.stringify(body) });
      onDone(
        isSale
          ? "✅ Sale confirmed. Stock has been reduced and the customer is saved."
          : "✅ Stock-in confirmed. Stock has been increased."
      );
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        window.location.href = "/admin/login";
        return;
      }
      setError(err instanceof Error ? err.message : "Could not confirm");
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    const question =
      entry.status === "confirmed"
        ? "Undo this confirmed entry? The stock will be put back."
        : "Discard this entry? Nothing will change in stock.";
    if (!window.confirm(question)) return;
    setBusy(true);
    setError("");
    try {
      await adminFetch<Entry>(`/admin/entries/${entry.id}/cancel`, { method: "POST" });
      onDone(entry.status === "confirmed" ? "↩️ Entry undone. Stock has been put back." : "Entry discarded.");
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        window.location.href = "/admin/login";
        return;
      }
      setError(err instanceof Error ? err.message : "Could not cancel");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border-2 border-terracotta/40 bg-white/80 p-6 shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-terracotta">
            Entry #{entry.id} · {entry.status === "pending_review" ? "waiting for review" : entry.status}
          </p>
          <h2 className="font-serif text-3xl">{readOnly ? "Entry details" : "Check and confirm"}</h2>
        </div>
        <button onClick={onClose} className="rounded-full border border-ink px-4 py-2 text-sm">
          Close
        </button>
      </div>

      {entry.notes && !readOnly && (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <strong>AI note:</strong> {entry.notes}
        </p>
      )}
      {entry.raw_text && (
        <p className="mt-3 rounded-xl bg-cream p-3 text-sm text-ink/70">
          <strong>What was said/typed:</strong> {entry.raw_text}
        </p>
      )}

      {/* Main details */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-medium">
          Type
          <select
            value={entryType}
            onChange={(e) => setEntryType(e.target.value as EntryType)}
            disabled={readOnly}
            className={`mt-1 ${inputClass}`}
          >
            <option value="sale">🔻 Sale (stock down)</option>
            <option value="stock_in">🔺 Stock in (stock up)</option>
          </select>
        </label>
        <label className="text-sm font-medium">
          Bill number
          <input value={billNumber} onChange={(e) => setBillNumber(e.target.value)} disabled={readOnly} className={`mt-1 ${inputClass}`} />
        </label>
        <label className="text-sm font-medium">
          Date
          <input type="date" value={billDate} onChange={(e) => setBillDate(e.target.value)} disabled={readOnly} className={`mt-1 ${inputClass}`} />
        </label>
        <label className="text-sm font-medium">
          Total amount (₹)
          <input type="number" min="0" step="0.01" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} disabled={readOnly} className={`mt-1 ${inputClass}`} />
        </label>
      </div>

      {/* Customer + payment (sales only) */}
      {isSale && (
        <div className="mt-6 rounded-2xl border border-sand/60 p-4">
          <p className="font-semibold">Customer</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm font-medium">
              Name
              <input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} disabled={readOnly} className={`mt-1 ${inputClass}`} />
            </label>
            <label className="text-sm font-medium">
              Phone
              <input value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} disabled={readOnly} className={`mt-1 ${inputClass}`} />
            </label>
            <label className="text-sm font-medium">
              City
              <input value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} disabled={readOnly} className={`mt-1 ${inputClass}`} />
            </label>
            <label className="text-sm font-medium">
              GSTIN (optional)
              <input value={customer.gstin} onChange={(e) => setCustomer({ ...customer, gstin: e.target.value })} disabled={readOnly} className={`mt-1 ${inputClass}`} />
            </label>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm font-medium">
              Payment
              <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as typeof paymentStatus)} disabled={readOnly} className={`mt-1 ${inputClass}`}>
                <option value="">Not mentioned</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid (baaki / udhaar)</option>
                <option value="partial">Partly paid</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Amount paid (₹)
              <input type="number" min="0" step="0.01" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} disabled={readOnly} className={`mt-1 ${inputClass}`} />
            </label>
          </div>
        </div>
      )}

      {/* Items */}
      <div className="mt-6">
        <p className="font-semibold">Items</p>
        <div className="mt-3 space-y-3">
          {items.map((item) => {
            const product = productsById.get(item.product_id);
            const qty = Number(item.quantity) || 0;
            const after = product ? product.current_stock + (isSale ? -qty : qty) : null;
            return (
              <div
                key={item.key}
                className={`rounded-2xl border p-4 ${
                  item.product_id ? "border-sand/60 bg-cream/60" : "border-red-300 bg-red-50/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-ink/70">
                    <span className="text-xs uppercase tracking-wider text-ink/50">On bill / said: </span>
                    {item.raw_description || "(new line)"}
                  </p>
                  {!readOnly && <ConfidenceBadge value={item.confidence} hasProduct={Boolean(item.product_id)} />}
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
                  <select
                    value={item.product_id}
                    onChange={(e) => chooseProduct(item.key, e.target.value)}
                    disabled={readOnly}
                    className={inputClass}
                  >
                    <option value="">— Choose product —</option>
                    {categories.map(([category, list]) => (
                      <optgroup key={category} label={category}>
                        {list.map((p) => (
                          <option key={p.id} value={String(p.id)}>
                            {p.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.key, { quantity: e.target.value })}
                    disabled={readOnly}
                    placeholder="Qty"
                    className={inputClass}
                  />
                  <input
                    value={item.unit}
                    onChange={(e) => updateItem(item.key, { unit: e.target.value })}
                    disabled={readOnly}
                    placeholder="Unit"
                    className={inputClass}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.rate}
                    onChange={(e) => updateItem(item.key, { rate: e.target.value })}
                    disabled={readOnly}
                    placeholder="Rate ₹"
                    className={inputClass}
                  />
                  {!readOnly && (
                    <button
                      onClick={() => removeItem(item.key)}
                      className="rounded-xl border border-sand px-3 text-sm hover:border-red-400 hover:text-red-700"
                      aria-label="Remove line"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {!readOnly && product && (
                  <p className={`mt-2 text-xs ${after !== null && after < 0 ? "font-semibold text-red-700" : "text-ink/60"}`}>
                    Stock now: {product.current_stock} → after: {after}
                    {after !== null && after < 0 && " (not enough stock: update stock or fix the quantity)"}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!readOnly && (
          <button onClick={addItem} className="mt-3 rounded-full border border-dashed border-ink/40 px-4 py-2 text-sm hover:border-terracotta">
            + Add a line
          </button>
        )}
      </div>

      {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {/* Actions */}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        {entry.status !== "cancelled" && (
          <button
            onClick={handleCancel}
            disabled={busy}
            className="rounded-full border border-red-400 px-5 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            {entry.status === "confirmed" ? "↩️ Undo (put stock back)" : "Discard"}
          </button>
        )}
        {!readOnly && (
          <button
            onClick={handleConfirm}
            disabled={busy}
            className="rounded-full bg-terracotta px-8 py-2.5 text-sm font-semibold text-cream hover:bg-terracotta-dark disabled:opacity-60"
          >
            {busy ? "Saving…" : isSale ? "✅ Confirm sale (stock down)" : "✅ Confirm stock in (stock up)"}
          </button>
        )}
      </div>
    </section>
  );
}