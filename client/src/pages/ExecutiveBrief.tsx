import { useMemo } from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip as RTooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { TrendingUp, TrendingDown, AlertTriangle, Sparkles } from "lucide-react";
import { Section, Stat, LayerPill, CountryPill, ScoreBar, ConfidenceBadge, ImpactBadge, EscalationDot } from "@/components/Primitives";
import { Link } from "wouter";
import { formatDelta, formatUsdM } from "@/lib/utils";
import { VALUE_LAYER_SHORT, type SignalSnapshot } from "@shared/schema";

export function ExecutiveBrief({ snapshot }: { snapshot: SignalSnapshot }) {
  const top = snapshot.topSignals.slice(0, 5);
  const totalCapex = useMemo(
    () =>
      snapshot.topSignals.reduce(
        (acc, s) => acc + (s.capexUsdM ?? 0) + (s.contractUsdM ?? 0),
        0,
      ),
    [snapshot.topSignals],
  );
  const escalations = snapshot.topSignals.filter((s) => s.escalation === "Brief" || s.escalation === "Immediate").length;

  return (
    <>
      {/* Top KPI strip */}
      <Section eyebrow="Week of" title={snapshot.weekOf} description={snapshot.executiveBrief.headline}>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
          <Stat
            label="Demand index"
            value={snapshot.demandPulse.index}
            delta={formatDelta(snapshot.demandPulse.weekDelta)}
            hint="Composite, 0-100"
            accent
          />
          <Stat
            label="Top signals"
            value={snapshot.topSignals.length}
            hint={`${escalations} flagged for executive escalation`}
          />
          <Stat
            label="Tracked capex / contracts"
            value={formatUsdM(totalCapex)}
            hint="Sum across published signals this week"
          />
          <Stat
            label="Open deals"
            value={snapshot.deals.length}
            hint={`${snapshot.deals.filter((d) => d.status !== "Closed" && d.status !== "Cancelled").length} live`}
          />
          <Stat
            label="Forecast hit-rate"
            value={`${Math.round(snapshot.calibration.forecastHitRate * 100)}%`}
            hint={`Rolling ${snapshot.calibration.windowDays}-day window`}
          />
        </div>
      </Section>

      {/* Brief content */}
      <Section eyebrow="Executive Brief" title="What matters this week" description="Five lines for the decision desk. Risks and opportunities surfaced separately.">
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 border border-card-border rounded-md bg-card p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-primary" /> Bullets
            </div>
            <ol className="space-y-2.5">
              {snapshot.executiveBrief.bullets.map((b, i) => (
                <li key={i} className="flex gap-3 text-[13.5px] leading-relaxed text-foreground/90">
                  <span className="text-primary font-mono text-[11px] mt-1 w-5 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-pretty">{b}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-4">
            <div className="border border-card-border rounded-md bg-card p-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-rose-300/80 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="h-3 w-3" /> Risks
              </div>
              <ul className="space-y-1.5">
                {snapshot.executiveBrief.risks.map((r, i) => (
                  <li key={i} className="text-[12.5px] text-foreground/85 leading-relaxed flex gap-2">
                    <span className="text-rose-400 mt-1.5 inline-block h-1 w-1 rounded-full shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-card-border rounded-md bg-card p-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-emerald-300/80 mb-2 flex items-center gap-1.5">
                <TrendingUp className="h-3 w-3" /> Opportunities
              </div>
              <ul className="space-y-1.5">
                {snapshot.executiveBrief.opportunities.map((r, i) => (
                  <li key={i} className="text-[12.5px] text-foreground/85 leading-relaxed flex gap-2">
                    <span className="text-emerald-400 mt-1.5 inline-block h-1 w-1 rounded-full shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* Top signals + demand pulse strip */}
      <Section
        eyebrow="Top of pipeline"
        title="Top signals"
        description="Highest-scoring published signals this week. Click into Signal Pipeline for full filters."
        right={
          <Link
            href="/pipeline"
            className="text-[11px] uppercase tracking-[0.14em] text-primary hover:underline"
          >
            View pipeline →
          </Link>
        }
      >
        <div className="border border-card-border rounded-md overflow-hidden bg-card">
          <table className="w-full text-[12.5px]">
            <thead className="bg-secondary/40 border-b border-border">
              <tr className="text-left text-muted-foreground">
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px] w-10">#</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Signal</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Layer</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Geo</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Score</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Conf · Impact</th>
                <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Escalation</th>
              </tr>
            </thead>
            <tbody>
              {top.map((s, i) => (
                <tr key={s.id} className="border-b border-border last:border-b-0 hover:bg-secondary/20 transition-colors">
                  <td className="px-3 py-3 font-mono text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-foreground text-pretty">{s.headline}</div>
                    <div className="text-[11.5px] text-muted-foreground mt-0.5 line-clamp-1">{s.soWhat}</div>
                  </td>
                  <td className="px-3 py-3"><LayerPill layer={s.layer} short /></td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.countries.map((c) => <CountryPill key={c} country={c} />)}
                    </div>
                  </td>
                  <td className="px-3 py-3 w-[110px]"><ScoreBar value={s.score.composite} /></td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <ConfidenceBadge value={s.confidence} />
                      <ImpactBadge value={s.impact} />
                    </div>
                  </td>
                  <td className="px-3 py-3"><EscalationDot level={s.escalation} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Demand pulse charts */}
      <Section
        eyebrow="Demand"
        title="Demand pulse"
        description="Composite demand temperature derived from pipeline signals."
      >
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Trailing 11 weeks · index 0-100
            </div>
            <div className="h-[180px]">
              <ResponsiveContainer>
                <AreaChart data={snapshot.demandPulse.trailing} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
                  <defs>
                    <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 2" vertical={false} />
                  <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} domain={[40, 90]} tickLine={false} axisLine={false} />
                  <RTooltip
                    contentStyle={{
                      background: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--popover-border))",
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="index" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#demandGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              By value-stack layer · current week
            </div>
            <div className="h-[180px]">
              <ResponsiveContainer>
                <BarChart data={snapshot.demandPulse.byLayer.map((l) => ({ ...l, name: VALUE_LAYER_SHORT[l.layer] }))} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 2" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <RTooltip
                    contentStyle={{
                      background: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--popover-border))",
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="index" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
