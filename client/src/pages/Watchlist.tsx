import { Section, LayerPill, CountryPill } from "@/components/Primitives";
import { cn } from "@/lib/utils";
import type { Player, SignalSnapshot } from "@shared/schema";

const TIER_STYLE: Record<Player["watchlistTier"], string> = {
  S: "border-primary text-primary bg-primary/10",
  A: "border-emerald-400/40 text-emerald-300",
  B: "border-sky-400/40 text-sky-300",
  C: "border-muted-foreground/40 text-muted-foreground",
};

export function Watchlist({ snapshot }: { snapshot: SignalSnapshot }) {
  const players = [...snapshot.watchlist].sort((a, b) => b.momentum - a.momentum);

  return (
    <Section
      eyebrow="Player Watchlist"
      title="Strategic players, ranked by momentum"
      description="Tier S–C reflects strategic gravity. Momentum is composite of capex, contract velocity, partnership depth and narrative."
    >
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {players.map((p) => (
          <div key={p.id} className="border border-card-border rounded-md bg-card p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[15px] font-semibold tracking-tight">{p.name}</div>
                <div className="text-[11px] text-muted-foreground">{p.type}</div>
              </div>
              <span className={cn("inline-flex items-center justify-center w-7 h-7 rounded-full border text-[12px] font-mono font-semibold", TIER_STYLE[p.watchlistTier])}>
                {p.watchlistTier}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {p.countries.map((c) => <CountryPill key={c} country={c} />)}
              {p.layers.map((l) => <LayerPill key={l} layer={l} short />)}
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-1">
                <span>Momentum</span>
                <span className="font-mono tabular-nums text-foreground/85">{p.momentum}</span>
              </div>
              <div className="h-1.5 bg-secondary/60 rounded overflow-hidden">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${p.momentum}%` }}
                />
              </div>
            </div>

            {p.notes && (
              <p className="text-[12px] text-muted-foreground leading-relaxed text-pretty mt-1">
                {p.notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}
