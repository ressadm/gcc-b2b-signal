import { useCallback, useEffect, useState } from "react";
import { Switch, Route, Router, Link } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { fetchSnapshot } from "@/lib/data";
import type { SignalSnapshot } from "@shared/schema";
import { ExecutiveBrief } from "@/pages/ExecutiveBrief";
import { SignalPipeline } from "@/pages/SignalPipeline";
import { DemandPulse } from "@/pages/DemandPulse";
import { ValueStack } from "@/pages/ValueStack";
import { Deals } from "@/pages/Deals";
import { Partnerships } from "@/pages/Partnerships";
import { Watchlist } from "@/pages/Watchlist";
import { Rejected } from "@/pages/Rejected";
import { AgentOS } from "@/pages/AgentOS";
import { Settings } from "@/pages/Settings";

function App() {
  const [snapshot, setSnapshot] = useState<SignalSnapshot | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchSnapshot()
      .then((d) => !cancelled && setSnapshot(d))
      .catch((e) => !cancelled && setError(e));
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return (
    <Router hook={useHashLocation}>
      <div className="min-h-screen flex bg-background text-foreground">
        <Sidebar weekOf={snapshot?.weekOf} />
        <div className="flex-1 flex flex-col min-w-0">
          <Header snapshot={snapshot} onRefresh={reload} />
          <main className="flex-1">
            {error && (
              <div className="px-6 py-10 text-center">
                <div className="inline-block border border-rose-500/40 rounded-md bg-rose-500/10 p-5 text-[13px]">
                  <div className="font-semibold text-rose-300 mb-1">Failed to load snapshot</div>
                  <div className="text-muted-foreground">{error.message}</div>
                </div>
              </div>
            )}
            {!snapshot && !error && <Skeleton />}
            {snapshot && (
              <Switch>
                <Route path="/" component={() => <ExecutiveBrief snapshot={snapshot} />} />
                <Route path="/pipeline" component={() => <SignalPipeline snapshot={snapshot} />} />
                <Route path="/demand" component={() => <DemandPulse snapshot={snapshot} />} />
                <Route path="/value-stack" component={() => <ValueStack snapshot={snapshot} />} />
                <Route path="/deals" component={() => <Deals snapshot={snapshot} />} />
                <Route path="/partnerships" component={() => <Partnerships snapshot={snapshot} />} />
                <Route path="/watchlist" component={() => <Watchlist snapshot={snapshot} />} />
                <Route path="/rejected" component={() => <Rejected snapshot={snapshot} />} />
                <Route path="/agent-os" component={() => <AgentOS />} />
                <Route path="/settings" component={() => <Settings snapshot={snapshot} onRefresh={reload} />} />
                <Route component={NotFound} />
              </Switch>
            )}
          </main>
          <footer className="px-6 py-4 border-t border-border text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground flex items-center justify-between">
            <span>GCC B2B Signal · Intelligence OS</span>
            <span className="font-mono normal-case tracking-normal">
              schema v{snapshot?.schemaVersion ?? "—"} · static bundle · GitHub Pages compatible
            </span>
          </footer>
        </div>
      </div>
    </Router>
  );
}

function Skeleton() {
  return (
    <div className="px-6 py-8 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 rounded-md border border-card-border bg-card animate-pulse" />
        ))}
      </div>
      <div className="h-48 rounded-md border border-card-border bg-card animate-pulse" />
      <div className="h-64 rounded-md border border-card-border bg-card animate-pulse" />
    </div>
  );
}

function NotFound() {
  return (
    <div className="px-6 py-16 text-center">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">404</div>
      <h1 className="text-lg font-semibold mb-2">No such view</h1>
      <p className="text-[13px] text-muted-foreground mb-4">
        The hash route you followed isn't part of the OS.
      </p>
      <Link
        href="/"
        className="inline-flex items-center px-3 py-1.5 rounded border border-border bg-card hover-elevate text-[12px]"
      >
        Back to Executive Brief
      </Link>
    </div>
  );
}

export default App;
