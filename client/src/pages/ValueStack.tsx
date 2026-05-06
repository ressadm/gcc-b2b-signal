import { ArrowRight } from "lucide-react";
import { Section } from "@/components/Primitives";
import { cn, formatPct } from "@/lib/utils";
import { VALUE_LAYER_LABEL, VALUE_LAYER_SHORT, type ValueLayer, type SignalSnapshot } from "@shared/schema";

const LAYER_ORDER: ValueLayer[] = [
  "L5_Services_GBS",
  "L4_Applications_AI",
  "L3_Platforms_Cloud",
  "L2_Compute_DC",
  "L1_Connectivity",
];

const LAYER_DESCRIPTION: Record<ValueLayer, string> = {
  L1_Connectivity: "Fiber, subsea, 5G/6G, edge transport — the access plane.",
  L2_Compute_DC: "Data centers, AI compute, GPU clusters, sovereign halls.",
  L3_Platforms_Cloud: "Hyperscalers, sovereign clouds, PaaS, MLOps, AI platforms.",
  L4_Applications_AI: "Verticalised AI, copilots, industry applications.",
  L5_Services_GBS: "Systems integration, managed services, cyber, BPO/GBS, advisory.",
};

export function ValueStack({ snapshot }: { snapshot: SignalSnapshot }) {
  const vm = snapshot.valueMigration;
  const byLayer: Record<ValueLayer, { share: number; yoyDelta: number }> = vm.layerShare.reduce(
    (acc, l) => {
      acc[l.layer] = { share: l.share, yoyDelta: l.yoyDelta };
      return acc;
    },
    {} as any,
  );
  const signalsByLayer: Record<string, number> = snapshot.topSignals.reduce(
    (acc, s) => {
      acc[s.layer] = (acc[s.layer] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <>
      <Section
        eyebrow="Value Stack"
        title="Five-layer value stack — where value is migrating"
        description="The OS tracks where value sits today and where it is moving on a 12-36 month horizon. Layer share = composite of attention, capex, contract revenue and strategic narrative."
      >
        <div className="grid lg:grid-cols-[1fr_360px] gap-4">
          {/* Stack visualisation */}
          <div className="border border-card-border rounded-md bg-card p-5">
            <div className="space-y-2">
              {LAYER_ORDER.map((layer) => {
                const meta = byLayer[layer];
                const sigCount = signalsByLayer[layer] ?? 0;
                return (
                  <div
                    key={layer}
                    className="grid grid-cols-[80px_1fr_auto] items-center gap-3"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                      {VALUE_LAYER_SHORT[layer]}
                    </div>
                    <div className="relative">
                      <div className="h-12 rounded-md border border-border bg-secondary/30 overflow-hidden">
                        <div
                          className="h-full bg-primary/25 border-r border-primary/40 flex items-center pl-3"
                          style={{ width: `${(meta?.share ?? 0) * 2.4}%` }}
                        >
                          <span className="text-[12px] font-medium text-foreground">
                            {VALUE_LAYER_LABEL[layer].split("·")[1]?.trim() ?? layer}
                          </span>
                        </div>
                      </div>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-3 text-[11px]">
                        <span className="font-mono tabular-nums text-foreground/85">
                          {meta?.share}%
                        </span>
                        <span
                          className={cn(
                            "font-mono tabular-nums",
                            (meta?.yoyDelta ?? 0) >= 0 ? "text-emerald-400" : "text-rose-400",
                          )}
                        >
                          {formatPct(meta?.yoyDelta ?? 0)}
                        </span>
                        <span className="font-mono text-muted-foreground">
                          {sigCount} sig
                        </span>
                      </div>
                    </div>
                    <div className="hidden md:block max-w-[260px] text-[11.5px] text-muted-foreground">
                      {LAYER_DESCRIPTION[layer]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Migration narrative */}
          <div className="border border-card-border rounded-md bg-card p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">
              Migration flows
            </div>
            <ul className="space-y-3">
              {vm.flows.map((f, i) => (
                <li key={i} className="text-[12.5px] leading-relaxed">
                  <div className="flex items-center gap-2 font-mono text-foreground/85 mb-1">
                    <span>{VALUE_LAYER_SHORT[f.from]}</span>
                    <ArrowRight className="h-3 w-3 text-primary" />
                    <span>{VALUE_LAYER_SHORT[f.to]}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground">
                      strength {(f.strength * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="text-foreground/80 text-pretty">{f.description}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}
