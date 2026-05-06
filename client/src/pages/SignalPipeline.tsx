import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  Section,
  LayerPill,
  CountryPill,
  ScoreBar,
  ConfidenceBadge,
  ImpactBadge,
  EscalationDot,
} from "@/components/Primitives";
import { cn, formatUsdM, relativeDate } from "@/lib/utils";
import {
  VALUE_LAYER_LABEL,
  VALUE_LAYER_SHORT,
  type Signal,
  type SignalCategory,
  type SignalSnapshot,
  type ValueLayer,
} from "@shared/schema";

const CATEGORY_OPTIONS: { value: SignalCategory | "All"; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Demand", label: "Demand" },
  { value: "Supply", label: "Supply" },
  { value: "Capex", label: "Capex" },
  { value: "MA_JV", label: "M&A / JV" },
  { value: "Partnership", label: "Partnership" },
  { value: "Regulation", label: "Regulation" },
  { value: "Geopolitics", label: "Geopolitics" },
  { value: "Product", label: "Product" },
  { value: "Capability", label: "Capability" },
  { value: "Talent", label: "Talent" },
  { value: "Pricing", label: "Pricing" },
  { value: "Weak_Signal", label: "Weak signal" },
];

export function SignalPipeline({ snapshot }: { snapshot: SignalSnapshot }) {
  const [layer, setLayer] = useState<ValueLayer | "All">("All");
  const [category, setCategory] = useState<SignalCategory | "All">("All");
  const [country, setCountry] = useState<string>("All");
  const [q, setQ] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(snapshot.topSignals[0]?.id ?? null);

  const filtered = useMemo(() => {
    return snapshot.topSignals.filter((s) => {
      if (layer !== "All" && s.layer !== layer) return false;
      if (category !== "All" && s.category !== category) return false;
      if (country !== "All" && !s.countries.includes(country as any)) return false;
      if (q.trim()) {
        const t = q.toLowerCase();
        return (
          s.headline.toLowerCase().includes(t) ||
          s.summary.toLowerCase().includes(t) ||
          s.players.some((p) => p.toLowerCase().includes(t))
        );
      }
      return true;
    });
  }, [snapshot.topSignals, layer, category, country, q]);

  const selected: Signal | undefined =
    filtered.find((s) => s.id === selectedId) ?? filtered[0];

  return (
    <Section
      eyebrow="Signal Pipeline"
      title={`${filtered.length} of ${snapshot.topSignals.length} published signals`}
      description="Filter, score and inspect the signals that cleared the rejection bar this week."
    >
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search headline, summary, player…"
            className="pl-8 pr-3 py-1.5 rounded-md border border-input bg-card text-[12px] w-[280px] focus:outline-none focus:border-primary"
            data-testid="input-search-signals"
          />
        </div>
        <FilterPills
          label="Layer"
          options={[
            { value: "All", label: "All" },
            ...(Object.keys(VALUE_LAYER_LABEL) as ValueLayer[]).map((l) => ({
              value: l,
              label: VALUE_LAYER_SHORT[l],
            })),
          ]}
          value={layer}
          onChange={(v) => setLayer(v as ValueLayer | "All")}
        />
        <FilterPills
          label="Geo"
          options={[
            { value: "All", label: "All" },
            { value: "SA", label: "SA" },
            { value: "AE", label: "AE" },
            { value: "QA", label: "QA" },
            { value: "OM", label: "OM" },
            { value: "BH", label: "BH" },
            { value: "KW", label: "KW" },
          ]}
          value={country}
          onChange={(v) => setCountry(v)}
        />
        <FilterPills
          label="Type"
          options={CATEGORY_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          value={category}
          onChange={(v) => setCategory(v as SignalCategory | "All")}
        />
      </div>

      <div className="grid lg:grid-cols-[1fr_400px] gap-4">
        {/* Table */}
        <div className="border border-card-border rounded-md overflow-hidden bg-card">
          <table className="w-full text-[12.5px]">
            <thead className="bg-secondary/40 border-b border-border">
              <tr className="text-left text-muted-foreground">
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Signal</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Layer · Geo</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">$ Capex/Contract</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Score</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Conf · Impact</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Seen</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={cn(
                    "border-b border-border last:border-b-0 cursor-pointer transition-colors",
                    selected?.id === s.id ? "bg-primary/5" : "hover:bg-secondary/30",
                  )}
                  data-testid={`row-signal-${s.id}`}
                >
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-foreground text-pretty">{s.headline}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {s.players.slice(0, 4).map((p) => (
                        <span key={p} className="text-[10.5px] font-mono text-muted-foreground">
                          {p}
                        </span>
                      )).reduce<React.ReactNode[]>((acc, el, i) => {
                        if (i > 0) acc.push(<span key={"sep" + i} className="text-muted-foreground/40">·</span>);
                        acc.push(el);
                        return acc;
                      }, [])}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-col gap-1">
                      <LayerPill layer={s.layer} short />
                      <div className="flex flex-wrap gap-1">
                        {s.countries.map((c) => <CountryPill key={c} country={c} />)}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-foreground/85">
                    {formatUsdM(s.capexUsdM ?? s.contractUsdM ?? null)}
                  </td>
                  <td className="px-3 py-2.5 w-[120px]"><ScoreBar value={s.score.composite} /></td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <ConfidenceBadge value={s.confidence} />
                      <ImpactBadge value={s.impact} />
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground text-[11px] font-mono">{relativeDate(s.firstSeenAt)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-muted-foreground text-[12px]">
                    No signals match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Detail panel */}
        <div className="border border-card-border rounded-md bg-card p-5 sticky top-[80px] self-start">
          {selected ? <SignalDetail signal={selected} /> : <div className="text-[12px] text-muted-foreground">Select a signal.</div>}
        </div>
      </div>
    </Section>
  );
}

function SignalDetail({ signal }: { signal: Signal }) {
  return (
    <>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Signal</div>
        <EscalationDot level={signal.escalation} />
      </div>
      <h3 className="text-[15px] font-semibold leading-snug text-balance">{signal.headline}</h3>
      <div className="flex flex-wrap items-center gap-1.5 mt-2">
        <LayerPill layer={signal.layer} />
        {signal.countries.map((c) => <CountryPill key={c} country={c} />)}
        <span className="px-1.5 py-0.5 rounded border border-border bg-secondary/40 text-[10px] font-mono uppercase tracking-wider">
          {signal.category.replace("_", " ")}
        </span>
        <span className="px-1.5 py-0.5 rounded border border-border bg-secondary/40 text-[10px] font-mono uppercase tracking-wider">
          {signal.horizon}
        </span>
      </div>

      <p className="text-[13px] text-foreground/90 mt-4 leading-relaxed text-pretty">{signal.summary}</p>

      <div className="mt-5">
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">So what</div>
        <p className="text-[12.5px] text-foreground/85 leading-relaxed text-pretty">{signal.soWhat}</p>
      </div>

      {signal.recommendedAction && (
        <div className="mt-4 border-l-2 border-primary pl-3">
          <div className="text-[10px] uppercase tracking-[0.18em] text-primary mb-1">Recommended action</div>
          <p className="text-[12.5px] text-foreground leading-relaxed">{signal.recommendedAction}</p>
        </div>
      )}

      <div className="mt-5 grid grid-cols-5 gap-1.5">
        {Object.entries(signal.score)
          .filter(([k]) => k !== "composite")
          .map(([k, v]) => (
            <div key={k} className="text-center">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
                {k.replace(/([A-Z])/g, " $1")}
              </div>
              <div className="text-[13px] font-semibold tabular-nums">{v}</div>
            </div>
          ))}
      </div>

      <div className="mt-5">
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">Sources ({signal.sources.length})</div>
        <ul className="space-y-1.5">
          {signal.sources.map((src) => (
            <li key={src.id} className="flex items-center justify-between text-[11.5px] border-b border-border/50 pb-1 last:border-b-0">
              <span className="text-foreground/85">{src.name}</span>
              <span className="text-muted-foreground font-mono">
                {src.type} · {(src.credibility * 100).toFixed(0)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function FilterPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground mr-1">
        {label}
      </span>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "px-2 py-1 rounded text-[11px] font-mono uppercase tracking-wider border transition-colors",
              o.value === value
                ? "border-primary text-primary bg-primary/10"
                : "border-border text-muted-foreground hover:text-foreground hover:border-border",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
