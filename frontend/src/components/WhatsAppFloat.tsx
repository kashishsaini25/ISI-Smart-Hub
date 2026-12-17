import ChatWidget from "@/components/ChatWidget";
import { GENERAL_ENQUIRY_LINK } from "@/lib/site";

// Floating buttons on every customer page: "Ask ISI" AI chat + WhatsApp
export default function WhatsAppFloat() {
  return (
    <>
    <ChatWidget />
    <a
      href={GENERAL_ENQUIRY_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ISI on WhatsApp"
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3"
    >
      {/* Label that slides out on hover (computer only) */}
      <span className="hidden translate-x-3 rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream opacity-0 shadow-lg transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
        Get rates on WhatsApp
      </span>

      <span className="relative flex h-14 w-14 items-center justify-center">
        {/* Soft pulse ring */}
        <span className="animate-ping-soft absolute inset-0 rounded-full bg-[#25D366]" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition duration-300 group-hover:scale-110">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-7 w-7">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z"
            />
          </svg>
        </span>
      </span>
    </a>
    </>
  );
}