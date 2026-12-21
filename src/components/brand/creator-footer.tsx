import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export const CREATOR = {
  name: "Muhammad Ibsam",
  instagramHandle: "@muhammad_ibsam_09",
  instagramUrl: "https://www.instagram.com/muhammad_ibsam_09/",
  whatsappDisplay: "0322 8742404",
  whatsappUrl: "https://wa.me/923228742404",
} as const;

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2m0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23m4.52-6.16c-.25-.13-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28" />
    </svg>
  );
}

const linkClass =
  "inline-flex items-center gap-1.5 rounded-full border border-border bg-white/[0.02] px-2.5 py-1 text-[0.6875rem] text-secondary transition-colors hover:border-accent/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50";

export function CreatorLinks({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      <a href={CREATOR.instagramUrl} target="_blank" rel="noopener noreferrer" className={linkClass} aria-label={`Instagram ${CREATOR.instagramHandle}`}>
        <InstagramIcon className="size-3.5 text-accent" />
        {CREATOR.instagramHandle}
      </a>
      <a href={CREATOR.whatsappUrl} target="_blank" rel="noopener noreferrer" className={linkClass} aria-label={`WhatsApp ${CREATOR.whatsappDisplay}`}>
        <WhatsAppIcon className="size-3.5 text-accent" />
        {CREATOR.whatsappDisplay}
      </a>
    </span>
  );
}

/** Compact creator footer used in the app, admin and auth shells. */
export function CreatorFooter({ className }: { className?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className={cn("border-t border-border", className)}>
      <div className="flex flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p className="text-[0.6875rem] leading-relaxed text-tertiary">
          © {year} CONTEXTOS® ·{" "}
          <span className="inline-flex items-center gap-1 text-secondary">
            Made with <Heart className="size-3 fill-accent text-accent" aria-label="care" /> by{" "}
            <span className="font-medium text-primary">{CREATOR.name}</span>
          </span>
        </p>
        <CreatorLinks />
      </div>
    </footer>
  );
}
