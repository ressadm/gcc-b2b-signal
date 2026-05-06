import { Section, Stat } from "@/components/Primitives";
import { Download, RefreshCw, Github } from "lucide-react";
import type { SignalSnapshot } from "@shared/schema";

export function Settings({ snapshot, onRefresh }: { snapshot: SignalSnapshot; onRefresh: () => void }) {
  const sq = snapshot.sourceQuality;
  const cal = snapshot.calibration;

  return (
    <>
      <Section eyebrow="Settings & Refresh" title="Operational controls" description="The OS publishes a versioned snapshot every cycle. Archives live under /data/archive/&lt;weekOf&gt;.json.">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <Stat label="Snapshot version" value={`v${snapshot.schemaVersion}`} hint="Schema version" />
          <Stat label="Week of" value={snapshot.weekOf} hint="ISO Monday" accent />
          <Stat label="Generated" value={new Date(snapshot.generatedAt).toUTCString().slice(5, 22)} hint="UTC" />
          <Stat label="Forecast hit-rate" value={`${Math.round(cal.forecastHitRate * 100)}%`} hint={`${cal.windowDays}-day window`} />
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">Reload snapshot</div>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed mb-3">
              Re-fetch <span className="font-mono">/data/current.json</span> from the deployed bundle. Use this after a weekly refresh has been published to GitHub.
            </p>
            <button
              onClick={onRefresh}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-border bg-secondary/40 hover-elevate text-[12px] font-medium"
              data-testid="button-reload-snapshot"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reload current.json
            </button>
          </div>

          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">Export snapshot</div>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed mb-3">
              Download a copy of the current snapshot as JSON. Useful for downstream BI / archival.
            </p>
            <a
              href="./data/current.json"
              download={`gcc-b2b-signal-${snapshot.weekOf}.json`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-border bg-secondary/40 hover-elevate text-[12px] font-medium"
              data-testid="link-download-snapshot"
            >
              <Download className="h-3.5 w-3.5" />
              Download JSON
            </a>
          </div>

          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">Repository</div>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed mb-3">
              The bundle is published via GitHub Pages. Weekly refresh is run by{" "}
              <span className="font-mono">scripts/refresh-weekly.mjs</span>.
            </p>
            <span
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-border bg-secondary/40 text-[12px] font-medium text-muted-foreground"
            >
              <Github className="h-3.5 w-3.5" />
              gcc-b2b-signal (repo TBD)
            </span>
          </div>
        </div>
      </Section>

      <Section eyebrow="Source quality" title={`${sq.totalSourcesTracked} sources tracked across the perimeter`}>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-3">By tier</div>
            <table className="w-full text-[12.5px]">
              <thead className="text-muted-foreground">
                <tr className="text-left">
                  <th className="font-medium uppercase tracking-wider text-[10px] py-1">Tier</th>
                  <th className="font-medium uppercase tracking-wider text-[10px] py-1">Count</th>
                  <th className="font-medium uppercase tracking-wider text-[10px] py-1">Avg credibility</th>
                </tr>
              </thead>
              <tbody>
                {sq.byTier.map((t) => (
                  <tr key={t.tier} className="border-t border-border">
                    <td className="py-2 font-mono">{t.tier}</td>
                    <td className="py-2 tabular-nums">{t.count}</td>
                    <td className="py-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-secondary/60 rounded overflow-hidden max-w-[140px]">
                          <div className="h-full bg-primary" style={{ width: `${t.avgCredibility * 100}%` }} />
                        </div>
                        <span className="font-mono tabular-nums text-foreground/85 w-10 text-right">
                          {(t.avgCredibility * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-card-border rounded-md bg-card p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-3">Top contributing sources</div>
            <ul className="space-y-1.5">
              {sq.topSources.map((s) => (
                <li key={s.name} className="flex items-center justify-between text-[12.5px] border-b border-border/50 pb-1.5 last:border-b-0">
                  <div>
                    <span className="text-foreground/90">{s.name}</span>
                    <span className="text-[10.5px] text-muted-foreground font-mono ml-2">{s.type}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono tabular-nums">{s.signalsContributed}</span>
                    <span className="text-muted-foreground text-[10.5px] ml-2">
                      {(s.credibility * 100).toFixed(0)}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section eyebrow="Calibration" title="Discipline metrics over the rolling window">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="Signals ingested" value={cal.signalsIngested} hint={`${cal.windowDays}-day window`} />
          <Stat label="Signals published" value={cal.signalsPublished} hint={`${Math.round((cal.signalsPublished / cal.signalsIngested) * 100)}% pass rate`} />
          <Stat label="Rejection rate" value={`${Math.round(cal.rejectionRate * 100)}%`} hint="Higher = stricter filter" />
          <Stat label="Avg score" value={cal.avgScore.toFixed(1)} hint="Across published signals" />
        </div>
        {cal.notes && (
          <p className="text-[12px] text-muted-foreground mt-4 leading-relaxed">{cal.notes}</p>
        )}
      </Section>
    </>
  );
}
