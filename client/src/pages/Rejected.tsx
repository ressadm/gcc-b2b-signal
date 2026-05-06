import { Section } from "@/components/Primitives";
import { shortDate } from "@/lib/utils";
import type { SignalSnapshot, RejectionReason } from "@shared/schema";

const REASON_LABEL: Record<RejectionReason, string> = {
  Single_Source_Unverified: "Single source · unverified",
  Vendor_Marketing_Only: "Vendor marketing only",
  Restated_From_Older_News: "Restated from older news",
  Out_Of_Scope_Geography: "Out of scope · geography",
  Out_Of_Scope_Segment: "Out of scope · segment",
  Insufficient_Specificity: "Insufficient specificity",
  Conflicting_Sources: "Conflicting sources",
  Duplicate: "Duplicate",
  Speculative_No_Quant: "Speculative · no quant",
};

export function Rejected({ snapshot }: { snapshot: SignalSnapshot }) {
  const rejected = snapshot.rejectedSignals;
  const total = rejected.length;

  return (
    <Section
      eyebrow="Rejected Log"
      title={`${total} candidates rejected this cycle`}
      description={`Rejection rate ${Math.round(snapshot.calibration.rejectionRate * 100)}% across ${snapshot.calibration.signalsIngested} ingested items. Discipline is the product.`}
    >
      <div className="space-y-2">
        {rejected.map((r) => (
          <div key={r.id} className="border border-card-border rounded-md bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-medium leading-snug text-pretty">{r.headline}</div>
                <p className="text-[12.5px] text-muted-foreground mt-1 leading-relaxed text-pretty">
                  {r.rationale}
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] font-mono uppercase tracking-wider text-rose-300/85">
                  {REASON_LABEL[r.reason]}
                </div>
                <div className="text-[10.5px] text-muted-foreground mt-0.5 font-mono">
                  {shortDate(r.rejectedAt)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
