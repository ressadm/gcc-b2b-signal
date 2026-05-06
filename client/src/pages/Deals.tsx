import { Section, LayerPill, CountryPill } from "@/components/Primitives";
import { cn, formatUsdM, shortDate } from "@/lib/utils";
import type { Deal, SignalSnapshot } from "@shared/schema";

const STATUS_STYLES: Record<Deal["status"], string> = {
  Rumored: "bg-slate-500/15 text-slate-300 border-slate-400/20",
  Announced: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Pending: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Closed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export function Deals({ snapshot }: { snapshot: SignalSnapshot }) {
  const deals = [...snapshot.deals].sort((a, b) =>
    a.announcedAt > b.announcedAt ? -1 : 1,
  );
  const total = deals.reduce((acc, d) => acc + (d.valueUsdM ?? 0), 0);

  return (
    <Section
      eyebrow="M&A / JV Watch"
      title={`${deals.length} live transactions · ${formatUsdM(total)} aggregate value`}
      description="Deal flow across the GCC B2B digital infrastructure perimeter — M&A, JVs, strategic stakes and material partnerships."
    >
      <div className="border border-card-border rounded-md overflow-hidden bg-card">
        <table className="w-full text-[12.5px]">
          <thead className="bg-secondary/40 border-b border-border">
            <tr className="text-left text-muted-foreground">
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Date</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Type</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Transaction</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Layer · Geo</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Value</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Status</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr key={d.id} className="border-b border-border last:border-b-0 hover:bg-secondary/20 transition-colors">
                <td className="px-3 py-3 font-mono text-[11px] text-muted-foreground">{shortDate(d.announcedAt)}</td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded border border-border bg-secondary/40 text-[10px] font-mono uppercase tracking-wider">
                    {d.type}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <div className="font-medium text-foreground text-pretty">{d.headline}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                    {d.rationale}
                  </div>
                  {(d.acquirer || d.partners.length > 0) && (
                    <div className="text-[10.5px] font-mono text-muted-foreground/80 mt-0.5">
                      {d.acquirer
                        ? `${d.acquirer} → ${d.target ?? "—"}`
                        : d.partners.join(" × ")}
                    </div>
                  )}
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-col gap-1">
                    <LayerPill layer={d.layer} short />
                    <div className="flex flex-wrap gap-1">
                      {d.countries.map((c) => <CountryPill key={c} country={c} />)}
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 font-mono tabular-nums text-foreground/85">
                  {formatUsdM(d.valueUsdM)}
                </td>
                <td className="px-3 py-3">
                  <span className={cn("inline-flex px-1.5 py-0.5 rounded border text-[10px] font-mono uppercase tracking-wider", STATUS_STYLES[d.status])}>
                    {d.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
