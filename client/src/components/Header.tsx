import { Calendar, GitBranch, RefreshCw } from "lucide-react";
import { Logo } from "./Logo";
import type { SignalSnapshot } from "@shared/schema";

export function Header({
  snapshot,
  onRefresh,
}: {
  snapshot: SignalSnapshot | null;
  onRefresh?: () => void;
}) {
  const generated = snapshot?.generatedAt
    ? new Date(snapshot.generatedAt).toUTCString().replace("GMT", "UTC")
    : "—";
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="lg:hidden flex items-center gap-2">
            <Logo className="h-6 w-6" />
            <span className="text-[13px] font-semibold">GCC B2B Signal</span>
          </div>
          <div className="hidden lg:flex flex-col leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                GCC B2B · Digital Infrastructure & AI · Market Intelligence OS
              </span>
              <span className="px-1.5 py-0.5 rounded border border-border text-[9px] font-mono uppercase tracking-wider text-muted-foreground">
                v0.1
              </span>
            </div>
            <div className="text-[12px] text-foreground/70 mt-0.5">
              {snapshot?.executiveBrief?.headline ?? "Loading executive brief…"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <div className="hidden md:flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span className="font-mono text-foreground/85">
              week of {snapshot?.weekOf ?? "—"}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-1.5">
            <GitBranch className="h-3.5 w-3.5" />
            <span className="font-mono">{generated}</span>
          </div>
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-border bg-card hover-elevate text-[11px] text-foreground"
            data-testid="button-refresh"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reload
          </button>
        </div>
      </div>
    </header>
  );
}
