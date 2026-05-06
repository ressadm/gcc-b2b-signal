import { Section } from "@/components/Primitives";
import { Compass, Layers, Calculator, ShieldX, Siren, CalendarRange } from "lucide-react";

export function AgentOS() {
  return (
    <>
      <Section
        eyebrow="Agent OS · Methodology"
        title="The user lens, scoring logic, rejection rules, escalation rules and cadence"
        description="The intelligence OS is built around a fixed user persona, a five-layer value-stack lens, a transparent score, a strict rejection bar, and three reporting cadences."
      >
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          <PrincipleCard
            icon={Compass}
            title="User lens"
            body={
              <ul className="space-y-1.5">
                <li><b>Who.</b> Senior B2B / strategy leadership in the GCC digital infrastructure & AI ecosystem.</li>
                <li><b>Geo priority.</b> Saudi Arabia first, UAE second, then Qatar / Oman / Bahrain / Kuwait.</li>
                <li><b>Decisions.</b> Capex commitments, GTM bets, partnership selection, M&amp;A targeting, regulatory positioning.</li>
                <li><b>Time horizon.</b> 0-3m for execution, 3-12m for capacity, 12-36m for strategy.</li>
                <li><b>Quality bar.</b> Cite-able, primary-source-anchored, GCC-specific. Generic global commentary is filtered out.</li>
              </ul>
            }
          />

          <PrincipleCard
            icon={Layers}
            title="Five-layer value stack"
            body={
              <ol className="space-y-1.5">
                <li><b>L1 · Connectivity.</b> Fiber, subsea, 5G/6G, edge transport.</li>
                <li><b>L2 · Compute &amp; DC.</b> Data centers, AI compute, GPU clusters, sovereign halls.</li>
                <li><b>L3 · Platforms &amp; Cloud.</b> Hyperscalers, sovereign cloud, PaaS, MLOps, AI platforms.</li>
                <li><b>L4 · Applications &amp; AI.</b> Verticalised AI, copilots, industry apps.</li>
                <li><b>L5 · Services &amp; GBS.</b> SI, MSP, cyber, BPO/GBS, advisory.</li>
                <li className="text-muted-foreground pt-1">Value migration across layers is the core analytical lens.</li>
              </ol>
            }
          />

          <PrincipleCard
            icon={Calculator}
            title="Scoring (composite 0–100)"
            body={
              <ul className="space-y-1.5">
                <li><b>Strategic impact</b> · 30% — does this re-shape competitive position?</li>
                <li><b>Market size</b> · 20% — capex / contract / TAM scale.</li>
                <li><b>Credibility</b> · 20% — source quality &amp; corroboration.</li>
                <li><b>Novelty</b> · 15% — is this new information vs. prior brief?</li>
                <li><b>Geographic fit</b> · 15% — alignment with KSA-first / UAE-second priority.</li>
                <li className="text-muted-foreground pt-1">Confidence A-D is independent of score and reflects evidentiary strength.</li>
              </ul>
            }
          />

          <PrincipleCard
            icon={ShieldX}
            title="Rejection rules (hard filter)"
            body={
              <ul className="space-y-1.5">
                <li><b>Single-source / unverified.</b> Drop until corroborated.</li>
                <li><b>Vendor marketing.</b> No primary methodology, no inclusion.</li>
                <li><b>Restated old news.</b> Must contain a new commercial milestone.</li>
                <li><b>Out-of-scope geography or segment.</b> Tracked only if it displaces in-perimeter demand.</li>
                <li><b>Insufficient specificity.</b> Below specificity bar (no quant, no players, no horizon).</li>
                <li><b>Speculative without quant.</b> Park as weak signal, not published.</li>
              </ul>
            }
          />

          <PrincipleCard
            icon={Siren}
            title="Escalation rules"
            body={
              <ul className="space-y-1.5">
                <li><b>Immediate.</b> Score ≥ 85 AND impact High AND horizon ≤ 3m. Triggers a same-day brief to the executive desk.</li>
                <li><b>Brief.</b> Score ≥ 75 AND (capex ≥ $1B OR regulator action OR top-tier player). Triggers weekly executive brief inclusion.</li>
                <li><b>Watch.</b> Score 60-74. Tracked, surfaced in pipeline, no executive push.</li>
                <li><b>Routine.</b> Score &lt; 60. Logged, not surfaced unless rolled-up.</li>
                <li className="text-muted-foreground pt-1">Confidence D auto-downgrades escalation by one tier.</li>
              </ul>
            }
          />

          <PrincipleCard
            icon={CalendarRange}
            title="Cadence — outputs"
            body={
              <ul className="space-y-1.5">
                <li><b>Weekly.</b> Snapshot refresh: top signals, demand pulse, deals, rejected log, calibration. Archived under <span className="font-mono text-foreground">/data/archive/&lt;weekOf&gt;.json</span>.</li>
                <li><b>Monthly.</b> Value-migration deep-dive across the five layers; player watchlist re-rank; partnership graph delta vs. prior month.</li>
                <li><b>Quarterly.</b> Strategic positioning report: scenario set, executive memo, calibration of forecasts, recommended actions for the desk.</li>
              </ul>
            }
          />
        </div>
      </Section>

      <Section eyebrow="Companion data objects" title="Schema surface — what the OS publishes each cycle">
        <div className="border border-card-border rounded-md bg-card overflow-hidden">
          <table className="w-full text-[12.5px]">
            <thead className="bg-secondary/40 border-b border-border">
              <tr className="text-left text-muted-foreground">
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Object</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Purpose</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Refresh</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["topSignals", "Published, scored signals — the core unit of intelligence.", "Weekly"],
                ["rejectedSignals", "Discipline log of what failed the rejection bar.", "Weekly"],
                ["demandPulse", "Composite demand temperature index by layer & country.", "Weekly"],
                ["deals", "M&A / JV / strategic stakes / material partnerships.", "Weekly"],
                ["partnership", "Nodes + edges of the GCC B2B partnership mesh.", "Weekly"],
                ["watchlist", "Tiered strategic players ranked by momentum.", "Weekly · re-tier monthly"],
                ["valueMigration", "Layer share + flow narrative; central analytical lens.", "Monthly"],
                ["sourceQuality", "Auditing meta — what we are reading and how reliable it is.", "Weekly"],
                ["calibration", "Hit rate, rejection rate, score & confidence averages.", "Weekly"],
                ["executiveBrief", "5-bullet headline + risks + opportunities for the desk.", "Weekly"],
              ].map(([k, purpose, cadence]) => (
                <tr key={k} className="border-b border-border last:border-b-0">
                  <td className="px-3 py-2 font-mono text-foreground/90">{k}</td>
                  <td className="px-3 py-2 text-foreground/85 text-pretty">{purpose}</td>
                  <td className="px-3 py-2 text-muted-foreground font-mono">{cadence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}

function PrincipleCard({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: React.ReactNode;
}) {
  return (
    <div className="border border-card-border rounded-md bg-card p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="text-[13px] font-semibold tracking-tight">{title}</h3>
      </div>
      <div className="text-[12.5px] text-foreground/85 leading-relaxed prose-tight">
        {body}
      </div>
    </div>
  );
}
