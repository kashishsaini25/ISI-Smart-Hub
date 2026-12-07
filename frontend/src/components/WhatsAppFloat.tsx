import { GENERAL_ENQUIRY_LINK } from "@/lib/site";

export default function WhatsAppFloat() {
  return (
    <a
      href={GENERAL_ENQUIRY_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ISI on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-7 w-7">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z"
        />
      </svg>
    </a>
  );
}