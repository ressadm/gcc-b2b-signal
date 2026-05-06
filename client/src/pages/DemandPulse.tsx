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
  Cell,
} from "recharts";
import { Section, Stat } from "@/components/Primitives";
import { formatDelta } from "@/lib/utils";
import {
  COUNTRY_LABEL,
  VALUE_LAYER_LABEL,
  VALUE_LAYER_SHORT,
  type SignalSnapshot,
} from "@shared/schema";

export function DemandPulse({ snapshot }: { snapshot: SignalSnapshot }) {
  const dp = snapshot.demandPulse;

  return (
    <>
      <Section
        eyebrow="Demand Pulse"
        title="Composite demand temperature for GCC B2B digital infrastructure"
        description="Index 0-100. Aggregates pipeline weight, RFP volume, capex commitments, regulatory cadence and partnership velocity."
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Stat label="Index (current)" value={dp.index} delta={formatDelta(dp.weekDelta)} accent />
          <Stat label="Top layer" value="L2 / Compute" hint="91 · +4.8 wk" />
          <Stat label="Top country" value="Saudi Arabia" hint="88 · +4.5 wk" />
          <Stat label="Themes" value={dp.topThemes.length} hint={dp.topThemes.slice(0, 2).join(" · ")} />
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Trailing demand index · weekly
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer>
                <AreaChart data={dp.trailing} margin={{ top: 10, right: 10, bottom: 0, left: -16 }}>
                  <defs>
                    <linearGradient id="dpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 2" vertical={false} />
                  <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} domain={[40, 100]} tickLine={false} axisLine={false} />
                  <RTooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="index" stroke="hsl(var(--primary))" strokeWidth={2.2} fill="url(#dpGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Top themes
            </div>
            <ul className="space-y-1.5">
              {dp.topThemes.map((t, i) => (
                <li key={t} className="flex items-center justify-between text-[12.5px] border-b border-border/50 pb-1.5 last:border-b-0">
                  <span className="text-foreground/85">{t}</span>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    #{String(i + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section eyebrow="By layer" title="Where demand sits across the value stack" description="Higher = more concentrated demand intensity in that layer.">
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Layer index
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer>
                <BarChart
                  data={dp.byLayer.map((l) => ({ ...l, name: VALUE_LAYER_SHORT[l.layer], full: VALUE_LAYER_LABEL[l.layer] }))}
                  margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
                >
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 2" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <RTooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: any, _name: any, item: any) => [`${value}`, item.payload.full]}
                  />
                  <Bar dataKey="index" radius={[3, 3, 0, 0]}>
                    {dp.byLayer.map((l, i) => (
                      <Cell key={l.layer} fill={i === 1 ? "hsl(var(--primary))" : "hsl(var(--chart-2))"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Country index
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer>
                <BarChart
                  data={dp.byCountry.map((c) => ({ ...c, name: c.country, full: COUNTRY_LABEL[c.country] }))}
                  margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
                  layout="vertical"
                >
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 2" horizontal={false} />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={42} />
                  <RTooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: any, _name: any, item: any) => [`${value}`, item.payload.full]}
                  />
                  <Bar dataKey="index" radius={[0, 3, 3, 0]}>
                    {dp.byCountry.map((c, i) => (
                      <Cell key={c.country} fill={i < 2 ? "hsl(var(--primary))" : "hsl(var(--chart-2))"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

const tooltipStyle = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--popover-border))",
  borderRadius: 6,
  fontSize: 12,
};
