import { cn } from "@/lib/utils";
import {
  VALUE_LAYER_LABEL,
  VALUE_LAYER_SHORT,
  COUNTRY_FLAG,
  COUNTRY_LABEL,
  type ValueLayer,
  type GccCountry,
  type Confidence,
  type Impact,
} from "@shared/schema";

/* ──────────────────────  Section header  ─────────────────────── */
export function Section({
  eyebrow,
  title,
  description,
  right,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="px-6 py-6 border-b border-border">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          {eyebrow && (
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
              {eyebrow}
            </div>
          )}
          <h2 className="text-lg font-semibold tracking-tight text-balance">{title}</h2>
          {description && (
            <p className="text-[13px] text-muted-foreground mt-1 max-w-2xl text-pretty">
              {description}
            </p>
          )}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

/* ──────────────────────  Stat card / KPI  ────────────────────── */
export function Stat({
  label,
  value,
  delta,
  hint,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  delta?: string;
  deltaPositive?: boolean;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "border rounded-md p-4",
        accent ? "bg-card border-primary/40" : "bg-card border-card-border",
      )}
    >
      <div className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-1.5 flex items-baseline gap-2">
        <div className={cn("text-2xl font-semibold tabular-nums", accent && "text-primary")}>
          {value}
        </div>
        {delta && (
          <div
            className={cn(
              "text-[11px] font-mono",
              delta.startsWith("-") ? "text-rose-400" : "text-emerald-400",
            )}
          >
            {delta}
          </div>
        )}
      </div>
      {hint && (
        <div className="text-[11px] text-muted-foreground mt-1.5">{hint}</div>
      )}
    </div>
  );
}

/* ──────────────────────  Layer & country pills  ──────────────────────── */
export function LayerPill({
  layer,
  short,
  className,
}: {
  layer: ValueLayer;
  short?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-1.5 py-0.5 rounded border border-border bg-secondary/40 text-[10px] font-mono uppercase tracking-wider text-foreground/85",
        className,
      )}
      title={VALUE_LAYER_LABEL[layer]}
    >
      {short ? VALUE_LAYER_SHORT[layer] : VALUE_LAYER_LABEL[layer]}
    </span>
  );
}

export function CountryPill({ country }: { country: GccCountry }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-border bg-secondary/40 text-[10px] font-mono"
      title={COUNTRY_LABEL[country]}
    >
      <span aria-hidden>{COUNTRY_FLAG[country]}</span>
      <span>{country}</span>
    </span>
  );
}

/* ──────────────────────  Confidence / Impact / Score  ─────────────── */
export function ConfidenceBadge({ value }: { value: Confidence }) {
  const colour = {
    A: "text-emerald-400 border-emerald-400/30",
    B: "text-sky-300 border-sky-300/30",
    C: "text-amber-400 border-amber-400/30",
    D: "text-rose-400 border-rose-400/30",
  }[value];
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center w-5 h-5 rounded border bg-background/60 text-[10px] font-mono font-semibold",
        colour,
      )}
      title={`Confidence: ${value}`}
    >
      {value}
    </span>
  );
}

export function ImpactBadge({ value }: { value: Impact }) {
  const colour = {
    High: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    Low: "bg-slate-500/20 text-slate-300 border-slate-400/20",
  }[value];
  return (
    <span
      className={cn(
        "inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-mono uppercase tracking-wider",
        colour,
      )}
    >
      {value}
    </span>
  );
}

export function ScoreBar({ value }: { value: number }) {
  const tier = value >= 85 ? "high" : value >= 70 ? "mid" : "low";
  const bar =
    tier === "high"
      ? "bg-primary"
      : tier === "mid"
        ? "bg-emerald-400"
        : "bg-muted-foreground/60";
  return (
    <div className="flex items-center gap-2 min-w-[80px]">
      <div className="flex-1 h-1.5 bg-secondary/60 rounded overflow-hidden">
        <div className={cn("h-full", bar)} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[11px] tabular-nums w-7 text-right">{Math.round(value)}</span>
    </div>
  );
}

export function EscalationDot({
  level,
}: {
  level: "None" | "Watch" | "Brief" | "Immediate";
}) {
  const map = {
    None: "bg-muted-foreground/40",
    Watch: "bg-sky-400",
    Brief: "bg-amber-400",
    Immediate: "bg-rose-500 animate-pulse",
  };
  const label = {
    None: "Routine",
    Watch: "Watch",
    Brief: "Brief",
    Immediate: "Immediate",
  };
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span className={cn("inline-block h-1.5 w-1.5 rounded-full", map[level])} />
      <span>{label[level]}</span>
    </span>
  );
}
