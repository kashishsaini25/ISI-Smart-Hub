"use client";

import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";
import { API_URL, GENERAL_ENQUIRY_LINK, Product, productEnquiryLink } from "@/lib/site";

type Language = "hindi" | "english" | "hinglish";

type Message = {
  role: "user" | "assistant";
  content: string;
  products?: Product[];
  needsWhatsapp?: boolean;
  welcome?: boolean; // the greeting is shown but not sent to the AI
  imageUrl?: string; // photo the customer sent (photo search)
};

const LANGUAGE_KEY = "isi-chat-language";

// Text for each answer language
const LANGUAGES: Record<
  Language,
  {
    label: string;
    sample: string;
    emoji: string;
    welcome: string;
    placeholder: string;
    suggestions: string[];
    photoChip: string;
    photoSent: string;
  }
> = {
  hindi: {
    label: "हिंदी",
    sample: "आपके लिए ये डिज़ाइन अच्छे रहेंगे",
    emoji: "🇮🇳",
    welcome:
      "नमस्ते 🙏 मैं Ask ISI हूँ, आपका AI सहायक। मोल्ड, 3D वॉल पैनल, टाइल मशीन, ऑक्साइड कलर या केमिकल के बारे में कुछ भी पूछिए। आप किसी भी भाषा में लिख या बोल सकते हैं!",
    placeholder: "अपना सवाल लिखें या 🎤 दबाकर बोलें…",
    suggestions: ["🧱 3D वॉल पैनल के डिज़ाइन दिखाओ", "🚗 पार्किंग टाइल के लिए कौन सा डिज़ाइन?", "⚙️ पेवर टाइल का बिज़नेस शुरू करना है", "🎨 ऑक्साइड कलर के बारे में बताओ"],
    photoChip: "📷 फोटो भेजकर डिज़ाइन ढूँढें",
    photoSent: "📷 इस फोटो जैसा डिज़ाइन ढूँढो",
  },
  english: {
    label: "English",
    sample: "These designs will suit you well",
    emoji: "🇬🇧",
    welcome:
      "Hello 🙏 I'm Ask ISI, your AI helper. Ask me anything about moulds, 3D wall panels, tile machines, oxide colours or chemicals. You can type or speak in any language!",
    placeholder: "Type or tap 🎤 to speak…",
    suggestions: ["🧱 Show me 3D wall panel designs", "🚗 Which design is best for parking?", "⚙️ I want to start a paver tile business", "🎨 Tell me about oxide colours"],
    photoChip: "📷 Find a design from a photo",
    photoSent: "📷 Find designs like this photo",
  },
  hinglish: {
    label: "Hinglish",
    sample: "Aapke liye ye designs best rahenge",
    emoji: "💬",
    welcome:
      "Namaste 🙏 Main Ask ISI hoon, aapka AI helper. Moulds, 3D wall panels, tile machines, oxide colours ya chemicals ke baare mein kuch bhi poochiye. Aap kisi bhi language mein likh ya bol sakte hain!",
    placeholder: "Sawal likhiye ya 🎤 dabakar boliye…",
    suggestions: ["🧱 3D wall panel ke designs dikhao", "🚗 Parking tile ke liye kaunsa design?", "⚙️ Paver tile business shuru karna hai", "🎨 Oxide colours ke baare mein batao"],
    photoChip: "📷 Photo bhejkar design dhoondho",
    photoSent: "📷 Is photo jaisa design dhoondho",
  },
};

// Voice typing (works in Chrome and Edge, on computer and Android)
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

// Makes phone photos smaller (max 1280px) so they upload and get checked faster
async function shrinkPhoto(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file; // some formats (e.g. HEIC) can't be resized in the browser: send as it is
  }
}

function welcomeMessage(lang: Language): Message {
  return { role: "assistant", content: LANGUAGES[lang].welcome, welcome: true };
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<Language | null>(null); // null = show the language choice
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Voice
  const [speechSupported, setSpeechSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"hi-IN" | "en-IN">("hi-IN");
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const w = window as unknown as SpeechWindow;
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));

    // Remember the language chosen last time on this phone/computer
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY) as Language | null;
      if (saved && saved in LANGUAGES) chooseLanguage(saved, false);
    } catch {
      // storage blocked: the customer simply chooses again
    }

    // Wake the server up as soon as a visitor arrives, so the first answer comes faster
    fetch(`${API_URL}/health`).catch(() => {});
    return () => recognitionRef.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest message in view
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    if (open && language) inputRef.current?.focus();
  }, [open, language]);

  function chooseLanguage(lang: Language, save = true) {
    setLanguage(lang);
    setVoiceLang(lang === "english" ? "en-IN" : "hi-IN");
    // Start the chat with a greeting, or replace the old greeting if nothing was asked yet
    setMessages((list) => (list.some((m) => !m.welcome) ? list : [welcomeMessage(lang)]));
    if (save) {
      try {
        localStorage.setItem(LANGUAGE_KEY, lang);
      } catch {
        // ignore
      }
    }
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || sending || !language) return;
    if (listening) recognitionRef.current?.stop();

    const next: Message[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setSending(true);

    try {
      const res = await fetch(`${API_URL}/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          messages: next.filter((m) => !m.welcome).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const detail = typeof data?.detail === "string" ? data.detail : "Something went wrong. Please try again.";
        setMessages((list) => [...list, { role: "assistant", content: detail, needsWhatsapp: true }]);
      } else {
        setMessages((list) => [
          ...list,
          { role: "assistant", content: data.reply, products: data.products, needsWhatsapp: data.needs_whatsapp },
        ]);
      }
    } catch {
      setMessages((list) => [
        ...list,
        {
          role: "assistant",
          content: "I can't connect right now. Please check your internet, or chat with us on WhatsApp.",
          needsWhatsapp: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  // ---------- Photo search: send a photo, get matching designs ----------
  async function sendPhoto(file: File) {
    if (!language || sending) return;
    if (listening) recognitionRef.current?.stop();

    const preview = URL.createObjectURL(file);
    setMessages((list) => [...list, { role: "user", content: LANGUAGES[language].photoSent, imageUrl: preview }]);
    setSending(true);

    try {
      const photo = await shrinkPhoto(file);
      const form = new FormData();
      form.append("photo", photo, photo === file ? file.name : "photo.jpg");
      form.append("language", language);

      const res = await fetch(`${API_URL}/assistant/photo-search`, { method: "POST", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const detail = typeof data?.detail === "string" ? data.detail : "Could not check the photo. Please try again.";
        setMessages((list) => [...list, { role: "assistant", content: detail, needsWhatsapp: true }]);
      } else {
        setMessages((list) => [
          ...list,
          { role: "assistant", content: data.reply, products: data.products, needsWhatsapp: data.needs_whatsapp },
        ]);
      }
    } catch {
      setMessages((list) => [
        ...list,
        {
          role: "assistant",
          content: "I can't connect right now. Please check your internet, or send the photo to us on WhatsApp.",
          needsWhatsapp: true,
        },
      ]);
    } finally {
      setSending(false);
      if (photoInputRef.current) photoInputRef.current.value = ""; // allow choosing the same photo again
    }
  }

  // ---------- Voice: speak, check the text, then press send ----------
  function startListening() {
    const w = window as unknown as SpeechWindow;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition || sending) return;

    const recognition = new Recognition();
    recognition.lang = voiceLang;
    recognition.continuous = true; // keeps listening through small pauses, until you tap stop
    recognition.interimResults = true;
    const startText = input.trim() ? `${input.trim()} ` : "";

    recognition.onresult = (event) => {
      let spoken = "";
      for (let i = 0; i < event.results.length; i++) spoken += event.results[i][0].transcript;
      setInput(startText + spoken); // the words appear in the box; nothing is sent yet
    };
    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      setVoiceError(
        event.error === "not-allowed"
          ? "🎤 Microphone is blocked. Allow the mic for this site, then try again."
          : event.error === "no-speech"
            ? "🎤 I didn't hear anything. Tap the mic and speak again."
            : "🎤 Voice did not work. Please try again or type."
      );
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
      inputRef.current?.focus(); // ready to check / edit the text and press send
    };

    recognitionRef.current = recognition;
    setVoiceError("");
    recognition.start();
    setListening(true);
  }

  function stopListening() {
    recognitionRef.current?.stop();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  const text = language ? LANGUAGES[language] : null;
  const askedSomething = messages.some((m) => !m.welcome);

  return (
    <>
      {/* Open / close button (sits above the WhatsApp button) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Ask ISI chat" : "Open Ask ISI chat"}
        aria-expanded={open}
        className="group fixed bottom-24 right-5 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-terracotta via-clay to-ochre-dark py-3 pl-4 pr-5 text-sm font-semibold text-cream shadow-xl shadow-terracotta/30 transition hover:-translate-y-0.5 hover:shadow-2xl"
      >
        <span className="relative flex h-6 w-6 items-center justify-center">
          {!open && <span className="animate-ping-soft absolute inset-0 rounded-full bg-cream/40" />}
          <span className="relative text-lg">{open ? "✕" : "✨"}</span>
        </span>
        {open ? "Close" : "Ask ISI"}
      </button>

      {/* Chat panel */}
      <div
        role="dialog"
        aria-label="Ask ISI assistant"
        className={`fixed bottom-40 right-5 z-50 flex h-[min(580px,calc(100vh-12rem))] w-[min(380px,calc(100vw-2.5rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-white/60 bg-cream shadow-2xl shadow-ink/30 transition duration-300 ${
          open ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0"
        }`}
      >
        {/* Header */}
        <div className="animate-gradient flex items-center gap-3 bg-gradient-to-r from-terracotta-dark via-terracotta to-clay px-4 py-3 text-cream">
          <Image src="/images/logo/isi-logo.png" alt="" width={38} height={38} className="rounded-full ring-2 ring-cream/40" />
          <div className="flex-1 leading-tight">
            <p className="font-serif text-xl font-semibold">Ask ISI ✨</p>
            <p className="flex items-center gap-1.5 text-[11px] text-cream/80">
              <span className="h-2 w-2 rounded-full bg-[#25D366]" /> AI assistant
            </p>
          </div>
          {language && (
            <button
              type="button"
              onClick={() => setLanguage(null)}
              title="Change answer language"
              className="rounded-full border border-cream/40 bg-white/10 px-3 py-1 text-xs font-semibold transition hover:bg-white/20"
            >
              🌐 {LANGUAGES[language].label} ▾
            </button>
          )}
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-1.5 hover:bg-white/15">
            ✕
          </button>
        </div>

        {/* ---------- Step 1: choose how you want the answers ---------- */}
        {!language && (
          <div className="flex flex-1 flex-col justify-center gap-3 overflow-y-auto px-5 py-6">
            <div className="animate-fade-up text-center">
              <p className="text-4xl">🌐</p>
              <p className="mt-2 font-serif text-2xl">How should I answer you?</p>
              <p className="mt-1 text-sm text-ink/60">आपको जवाब किस भाषा में चाहिए?</p>
              <p className="mt-2 text-xs text-ink/50">You can still type or speak in any language 🙂</p>
            </div>
            {(Object.keys(LANGUAGES) as Language[]).map((lang, i) => (
              <button
                key={lang}
                type="button"
                onClick={() => chooseLanguage(lang)}
                className="animate-fade-up group flex items-center gap-3 rounded-2xl border border-sand bg-white px-4 py-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-terracotta hover:shadow-md"
                style={{ animationDelay: `${100 + i * 100}ms` }}
              >
                <span className="text-2xl transition group-hover:scale-110">{LANGUAGES[lang].emoji}</span>
                <span className="flex-1">
                  <span className="block font-semibold">{LANGUAGES[lang].label}</span>
                  <span className="block text-xs text-ink/55">“{LANGUAGES[lang].sample}”</span>
                </span>
                <span className="text-terracotta opacity-0 transition group-hover:opacity-100">→</span>
              </button>
            ))}
          </div>
        )}

        {/* ---------- Step 2: the chat ---------- */}
        {language && text && (
          <>
            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`animate-fade-up max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                      m.role === "user"
                        ? "rounded-br-md bg-terracotta text-cream"
                        : "rounded-bl-md border border-sand/50 bg-white text-ink"
                    }`}
                  >
                    {m.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.imageUrl} alt="Photo you sent" className="mb-2 max-h-48 w-full rounded-xl object-cover" />
                    )}
                    {m.content}
                  </div>

                  {/* Suggested products */}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2 flex w-full gap-2 overflow-x-auto pb-1">
                      {m.products.map((p) => (
                        <div key={p.id} className="w-36 shrink-0 overflow-hidden rounded-2xl border border-sand/50 bg-white shadow-sm">
                          <a href={p.category_slug ? `/products/${p.category_slug}` : "/#products"} className="block">
                            <div className="relative aspect-square bg-sand-light">
                              {p.image_url && <Image src={p.image_url} alt={p.name} fill sizes="144px" className="object-cover" />}
                              {p.code && (
                                <span className="absolute left-1.5 top-1.5 rounded-full bg-cream/90 px-2 py-0.5 text-[10px] font-semibold text-terracotta">
                                  {p.code}
                                </span>
                              )}
                            </div>
                            <p className="line-clamp-2 px-2 pt-1.5 text-xs font-medium leading-snug">{p.name}</p>
                          </a>
                          <a
                            href={productEnquiryLink(p)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="m-2 block rounded-full bg-[#25D366] py-1 text-center text-[11px] font-semibold text-white"
                          >
                            Get rate
                          </a>
                        </div>
                      ))}
                    </div>
                  )}

                  {m.needsWhatsapp && (
                    <a
                      href={GENERAL_ENQUIRY_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:brightness-95"
                    >
                      💬 Continue on WhatsApp
                    </a>
                  )}
                </div>
              ))}

              {/* Typing dots */}
              {sending && (
                <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-sand/50 bg-white px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-terracotta" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-clay [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-ochre [animation-delay:300ms]" />
                </div>
              )}

              {/* Quick questions (only at the start) */}
              {!askedSomething && !sending && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="rounded-full border border-teal/40 bg-teal/10 px-3 py-1.5 text-left text-xs font-semibold text-teal transition hover:-translate-y-0.5 hover:border-teal"
                  >
                    {text.photoChip}
                  </button>
                  {text.suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-terracotta/30 bg-white px-3 py-1.5 text-left text-xs font-medium text-terracotta-dark transition hover:-translate-y-0.5 hover:border-terracotta hover:bg-terracotta/5"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="border-t border-sand/50 bg-white/70 p-3">
              {voiceError && <p className="mb-2 rounded-xl bg-red-50 px-3 py-1.5 text-xs text-red-700">{voiceError}</p>}
              {listening && (
                <p className="mb-2 flex items-center justify-center gap-2 text-xs font-semibold text-terracotta">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping-soft absolute inset-0 rounded-full bg-red-500" />
                    <span className="relative h-2.5 w-2.5 rounded-full bg-red-500" />
                  </span>
                  Listening… tap ■ when you finish, then press ➤
                </p>
              )}
              <div className="flex items-center gap-2">
                {speechSupported && (
                  <>
                    <button
                      type="button"
                      onClick={() => setVoiceLang((l) => (l === "hi-IN" ? "en-IN" : "hi-IN"))}
                      disabled={listening}
                      title="Language you will speak in"
                      className="h-10 shrink-0 rounded-full border border-sand bg-cream px-2.5 text-xs font-bold text-terracotta-dark hover:border-terracotta disabled:opacity-50"
                    >
                      🎙️{voiceLang === "hi-IN" ? "हि" : "EN"}
                    </button>
                    <button
                      type="button"
                      onClick={listening ? stopListening : startListening}
                      disabled={sending}
                      aria-label={listening ? "Stop listening" : "Speak your question"}
                      title={listening ? "Stop" : "Speak"}
                      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg transition disabled:opacity-40 ${
                        listening ? "bg-red-500 text-white" : "border border-terracotta/40 bg-cream hover:bg-terracotta/10"
                      }`}
                    >
                      {listening && <span className="animate-ping-soft absolute inset-0 rounded-full bg-red-500" />}
                      <span className="relative">{listening ? "■" : "🎤"}</span>
                    </button>
                  </>
                )}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) sendPhoto(file);
                  }}
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={sending || listening}
                  aria-label="Send a photo to find matching designs"
                  title="Find designs from a photo"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal/40 bg-cream text-lg transition hover:bg-teal/10 disabled:opacity-40"
                >
                  📷
                </button>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder={listening ? "Listening…" : text.placeholder}
                  className="min-w-0 flex-1 rounded-full border border-sand bg-cream px-4 py-2.5 text-sm outline-none focus:border-terracotta"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terracotta text-cream transition hover:bg-terracotta-dark disabled:opacity-40"
                >
                  ➤
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-ink/45">
                AI answers can be wrong. Rates are shared only on WhatsApp.
              </p>
            </form>
          </>
        )}
      </div>
    </>
  );
}