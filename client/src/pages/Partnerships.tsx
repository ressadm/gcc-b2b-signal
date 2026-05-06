import { useMemo, useState } from "react";
import { Section, LayerPill } from "@/components/Primitives";
import { cn } from "@/lib/utils";
import {
  VALUE_LAYER_LABEL,
  VALUE_LAYER_SHORT,
  type PartnershipEdge,
  type PartnershipNode,
  type SignalSnapshot,
  type ValueLayer,
} from "@shared/schema";

/**
 * Force-directed layout we don't want — for an executive dashboard a
 * deterministic circular layout is more legible. Nodes are placed evenly
 * around an arc; edges drawn as smooth curves underneath.
 */
function layoutNodes(nodes: PartnershipNode[], width: number, height: number) {
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) * 0.42;
  return nodes.map((n, i) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    return {
      ...n,
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  });
}

const EDGE_COLOUR: Record<PartnershipEdge["type"], string> = {
  GTM: "hsl(var(--chart-2))",
  Reseller: "hsl(var(--chart-3))",
  JV: "hsl(var(--primary))",
  Investment: "hsl(var(--chart-4))",
  Codev: "hsl(var(--chart-5))",
  MSA: "hsl(var(--chart-3))",
};

export function Partnerships({ snapshot }: { snapshot: SignalSnapshot }) {
  const [filterLayer, setFilterLayer] = useState<ValueLayer | "All">("All");
  const [hover, setHover] = useState<string | null>(null);

  const width = 720;
  const height = 460;

  const filteredEdges = useMemo(
    () => snapshot.partnership.edges.filter((e) => filterLayer === "All" || e.layer === filterLayer),
    [snapshot.partnership.edges, filterLayer],
  );

  const visibleNodeIds = useMemo(() => {
    const ids = new Set<string>();
    filteredEdges.forEach((e) => {
      ids.add(e.from);
      ids.add(e.to);
    });
    return ids;
  }, [filteredEdges]);

  const nodes = useMemo(
    () =>
      layoutNodes(
        snapshot.partnership.nodes.filter((n) => filterLayer === "All" || visibleNodeIds.has(n.id)),
        width,
        height,
      ),
    [snapshot.partnership.nodes, filterLayer, visibleNodeIds],
  );

  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  return (
    <Section
      eyebrow="Partnership Graph"
      title="Hyperscaler · telco · sovereign · SI co-dev mesh"
      description="Edges = JV / GTM / co-dev / MSA / investment. Filter by value-stack layer."
      right={
        <div className="flex flex-wrap gap-1">
          {(["All", "L1_Connectivity", "L2_Compute_DC", "L3_Platforms_Cloud", "L4_Applications_AI", "L5_Services_GBS"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setFilterLayer(l as any)}
              className={cn(
                "px-2 py-1 rounded text-[11px] font-mono uppercase tracking-wider border",
                l === filterLayer
                  ? "border-primary text-primary bg-primary/10"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {l === "All" ? "All" : VALUE_LAYER_SHORT[l as ValueLayer]}
            </button>
          ))}
        </div>
      }
    >
      <div className="border border-card-border rounded-md bg-card relative grid-bg">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          {/* edges */}
          {filteredEdges.map((e, i) => {
            const a = nodeById.get(e.from);
            const b = nodeById.get(e.to);
            if (!a || !b) return null;
            const active = hover === e.from || hover === e.to;
            return (
              <g key={i} opacity={active ? 1 : hover ? 0.2 : 0.65}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={EDGE_COLOUR[e.type]}
                  strokeWidth={1 + e.weight * 2.4}
                  strokeOpacity={0.55}
                />
              </g>
            );
          })}

          {/* nodes */}
          {nodes.map((n) => {
            const active = hover === n.id;
            return (
              <g
                key={n.id}
                transform={`translate(${n.x}, ${n.y})`}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                style={{ cursor: "pointer" }}
              >
                <circle r={active ? 10 : 7} fill="hsl(var(--primary))" stroke="hsl(var(--background))" strokeWidth={2} />
                <text
                  x={0}
                  y={-14}
                  textAnchor="middle"
                  fontSize={11}
                  fill="hsl(var(--foreground))"
                  style={{
                    fontFamily: "var(--font-sans)",
                    fontWeight: active ? 600 : 500,
                    pointerEvents: "none",
                  }}
                >
                  {n.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute left-4 bottom-4 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono uppercase tracking-wider">
          {Object.entries(EDGE_COLOUR).map(([type, colour]) => (
            <div key={type} className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4" style={{ background: colour }} />
              <span className="text-muted-foreground">{type}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Edge list */}
      <div className="mt-4 border border-card-border rounded-md bg-card">
        <table className="w-full text-[12.5px]">
          <thead className="bg-secondary/40 border-b border-border">
            <tr className="text-left text-muted-foreground">
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">From</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">→ To</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Type</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Layer</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Weight</th>
              <th className="px-3 py-2 font-medium uppercase tracking-wider text-[10px]">Detail</th>
            </tr>
          </thead>
          <tbody>
            {filteredEdges.map((e, i) => (
              <tr key={i} className="border-b border-border last:border-b-0 hover:bg-secondary/20">
                <td className="px-3 py-2 font-medium">{nodeById.get(e.from)?.name ?? e.from}</td>
                <td className="px-3 py-2 font-medium">{nodeById.get(e.to)?.name ?? e.to}</td>
                <td className="px-3 py-2">
                  <span
                    className="inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-mono uppercase tracking-wider"
                    style={{
                      borderColor: EDGE_COLOUR[e.type],
                      color: EDGE_COLOUR[e.type],
                    }}
                  >
                    {e.type}
                  </span>
                </td>
                <td className="px-3 py-2"><LayerPill layer={e.layer} short /></td>
                <td className="px-3 py-2 font-mono tabular-nums">{e.weight.toFixed(2)}</td>
                <td className="px-3 py-2 text-muted-foreground">{e.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-muted-foreground mt-3">
        Note: layout is deterministic (circular) for legibility. Filter by{" "}
        <span className="font-mono">{filterLayer === "All" ? "All" : VALUE_LAYER_LABEL[filterLayer]}</span>{" "}
        to inspect a single layer. Hover a node to highlight its connections.
      </p>
    </Section>
  );
}
