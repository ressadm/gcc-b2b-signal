import { cn } from "@/lib/utils";

/**
 * GCC B2B Signal mark.
 * Five horizontal strata = the five-layer value stack.
 * A single rising signal beam pierces them, terminating in a small triangle —
 * the "signal escalation" arrow. Monochrome, currentColor compatible.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-label="GCC B2B Signal"
      className={cn("h-7 w-7", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
    >
      <line x1="4" y1="8"  x2="32" y2="8"  opacity="0.35" />
      <line x1="4" y1="14" x2="32" y2="14" opacity="0.55" />
      <line x1="4" y1="20" x2="32" y2="20" opacity="0.75" />
      <line x1="4" y1="26" x2="32" y2="26" opacity="0.9" />
      <line x1="4" y1="32" x2="32" y2="32" opacity="1" />
      {/* signal beam (amber/primary) */}
      <path
        d="M8 32 L18 18 L26 22 L30 6"
        stroke="hsl(var(--primary))"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="30" cy="6" r="2.2" fill="hsl(var(--primary))" stroke="none" />
    </svg>
  );
}
