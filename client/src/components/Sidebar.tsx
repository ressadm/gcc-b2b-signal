import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Activity,
  Gauge,
  Layers,
  Handshake,
  Network,
  ShieldX,
  Settings2,
  Cpu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "Intelligence" | "Coverage" | "System";
}

const NAV: NavItem[] = [
  { href: "/",            label: "Executive Brief",  icon: LayoutDashboard, group: "Intelligence" },
  { href: "/pipeline",    label: "Signal Pipeline",  icon: Activity,        group: "Intelligence" },
  { href: "/demand",      label: "Demand Pulse",     icon: Gauge,           group: "Intelligence" },
  { href: "/value-stack", label: "Value Stack",      icon: Layers,          group: "Coverage" },
  { href: "/deals",       label: "M&A / JV Watch",   icon: Handshake,       group: "Coverage" },
  { href: "/partnerships",label: "Partnership Graph",icon: Network,         group: "Coverage" },
  { href: "/watchlist",   label: "Player Watchlist", icon: Cpu,             group: "Coverage" },
  { href: "/rejected",    label: "Rejected Log",     icon: ShieldX,         group: "System" },
  { href: "/agent-os",    label: "Agent OS",         icon: Layers,          group: "System" },
  { href: "/settings",    label: "Settings & Refresh", icon: Settings2,     group: "System" },
];

export function Sidebar({ weekOf }: { weekOf?: string }) {
  const [pathname] = useLocation();

  const groups: Array<NavItem["group"]> = ["Intelligence", "Coverage", "System"];

  return (
    <aside className="hidden lg:flex w-[240px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-sidebar-border">
        <Logo className="h-7 w-7 text-sidebar-foreground" />
        <div className="leading-tight">
          <div className="text-[13px] font-semibold tracking-wide">GCC B2B Signal</div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Intelligence&nbsp;OS
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group} className="mb-5">
            <div className="px-2 mb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {group}
            </div>
            <ul className="space-y-0.5">
              {NAV.filter((n) => n.group === group).map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] hover-elevate border border-transparent",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border font-medium"
                          : "text-sidebar-foreground/85",
                      )}
                      data-testid={`link-${item.href.replace("/", "") || "home"}`}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-5 py-3 border-t border-sidebar-border text-[11px] text-muted-foreground space-y-1">
        <div className="flex items-center justify-between">
          <span className="uppercase tracking-[0.14em] text-[9px]">Weekly snapshot</span>
          <span className="font-mono text-foreground/80">{weekOf ?? "—"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Calibrated · Tier-A sources</span>
        </div>
      </div>
    </aside>
  );
}
