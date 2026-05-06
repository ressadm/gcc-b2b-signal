/**
 * GCC B2B Signal — data schema.
 *
 * Companion schemas for the master prompt's intelligence objects.
 * All data is written to /public/data/current.json (live snapshot)
 * and snapshotted to /public/data/archive/<YYYY-MM-DD>.json each refresh.
 *
 * Geography priority is implicit in seeded data: Saudi Arabia first,
 * UAE second, then Qatar / Oman / Bahrain / Kuwait. The schema is
 * geography-agnostic — country is a tagged enum.
 */

import { z } from "zod";

/* ────────────────────────────  Enumerations  ──────────────────────────── */

export const GccCountryEnum = z.enum([
  "SA", // Saudi Arabia (priority 1)
  "AE", // UAE (priority 2)
  "QA",
  "OM",
  "BH",
  "KW",
  "GCC", // pan-GCC
]);
export type GccCountry = z.infer<typeof GccCountryEnum>;

/**
 * The five-layer value stack. Value migration across these layers is
 * the central analytical lens of the OS.
 */
export const ValueLayerEnum = z.enum([
  "L1_Connectivity",        // fiber, subsea, 5G/6G, edge connectivity
  "L2_Compute_DC",          // data centers, AI compute, GPU clusters, sovereign cloud
  "L3_Platforms_Cloud",     // hyperscalers, sovereign clouds, PaaS, SaaS, AI platforms
  "L4_Applications_AI",     // verticalised AI, copilots, industry apps, MLOps
  "L5_Services_GBS",        // SI, managed services, cyber, BPO/GBS, advisory
]);
export type ValueLayer = z.infer<typeof ValueLayerEnum>;

export const PlayerTypeEnum = z.enum([
  "Telco",
  "Hyperscaler",
  "SovereignCloud",
  "DataCenter",
  "SystemIntegrator",
  "ManagedServicesProvider",
  "CyberVendor",
  "BPO_GBS",
  "Startup",
  "Regulator",
  "Sovereign",          // PIF, Mubadala, ADIA, ADQ, etc.
  "EnterpriseBuyer",
  "Hardware_OEM",
  "Other",
]);
export type PlayerType = z.infer<typeof PlayerTypeEnum>;

export const SignalCategoryEnum = z.enum([
  "Demand",
  "Supply",
  "MA_JV",            // M&A / joint venture / strategic stake
  "Partnership",
  "Regulation",
  "Geopolitics",
  "Capex",
  "Talent",
  "Pricing",
  "Product",
  "Capability",
  "Weak_Signal",
]);
export type SignalCategory = z.infer<typeof SignalCategoryEnum>;

export const ConfidenceEnum = z.enum(["A", "B", "C", "D"]);
export type Confidence = z.infer<typeof ConfidenceEnum>;

export const ImpactEnum = z.enum(["High", "Medium", "Low"]);
export type Impact = z.infer<typeof ImpactEnum>;

export const HorizonEnum = z.enum(["0-3m", "3-12m", "12-36m", "36m+"]);
export type Horizon = z.infer<typeof HorizonEnum>;

export const RejectionReasonEnum = z.enum([
  "Single_Source_Unverified",
  "Vendor_Marketing_Only",
  "Restated_From_Older_News",
  "Out_Of_Scope_Geography",
  "Out_Of_Scope_Segment",
  "Insufficient_Specificity",
  "Conflicting_Sources",
  "Duplicate",
  "Speculative_No_Quant",
]);
export type RejectionReason = z.infer<typeof RejectionReasonEnum>;

/* ────────────────────────────  Core objects  ──────────────────────────── */

export const SourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string().url().optional(),
  type: z.enum([
    "PrimaryFiling",
    "RegulatorPublication",
    "Tier1Press",
    "TradePress",
    "EarningsCall",
    "PressRelease",
    "Analyst",
    "Tender",
    "JobPosting",
    "Conference",
    "Social",
    "Other",
  ]),
  publishedAt: z.string().describe("ISO date"),
  credibility: z.number().min(0).max(1).describe("0..1, source-quality weighted"),
});
export type Source = z.infer<typeof SourceSchema>;

export const SignalScoreSchema = z.object({
  /** Master score 0-100, rendered prominently in UI. */
  composite: z.number().min(0).max(100),
  /** Component scores. Sum need not equal composite — model can be tuned. */
  strategicImpact: z.number().min(0).max(100),
  marketSize: z.number().min(0).max(100),
  credibility: z.number().min(0).max(100),
  novelty: z.number().min(0).max(100),
  geographicFit: z.number().min(0).max(100),
});
export type SignalScore = z.infer<typeof SignalScoreSchema>;

export const SignalSchema = z.object({
  id: z.string(),
  headline: z.string(),
  summary: z.string(),
  category: SignalCategoryEnum,
  layer: ValueLayerEnum,
  countries: z.array(GccCountryEnum).min(1),
  players: z.array(z.string()).default([]),
  playerTypes: z.array(PlayerTypeEnum).default([]),
  capexUsdM: z.number().nullable().optional(),
  contractUsdM: z.number().nullable().optional(),
  horizon: HorizonEnum,
  impact: ImpactEnum,
  confidence: ConfidenceEnum,
  score: SignalScoreSchema,
  sources: z.array(SourceSchema).min(1),
  firstSeenAt: z.string(),
  lastUpdatedAt: z.string(),
  tags: z.array(z.string()).default([]),
  /** Why this matters for the user — analyst commentary, 1-3 lines. */
  soWhat: z.string(),
  /** Suggested executive action. */
  recommendedAction: z.string().optional(),
  escalation: z.enum(["None", "Watch", "Brief", "Immediate"]).default("None"),
});
export type Signal = z.infer<typeof SignalSchema>;

export const RejectedSignalSchema = z.object({
  id: z.string(),
  headline: z.string(),
  reason: RejectionReasonEnum,
  rejectedAt: z.string(),
  rationale: z.string(),
  sources: z.array(SourceSchema).default([]),
});
export type RejectedSignal = z.infer<typeof RejectedSignalSchema>;

export const DemandPulseSchema = z.object({
  asOf: z.string(),
  /** Aggregate demand temperature 0-100 (composite of pipeline signals). */
  index: z.number().min(0).max(100),
  weekDelta: z.number(),
  byLayer: z.array(
    z.object({
      layer: ValueLayerEnum,
      index: z.number(),
      delta: z.number(),
    }),
  ),
  byCountry: z.array(
    z.object({
      country: GccCountryEnum,
      index: z.number(),
      delta: z.number(),
    }),
  ),
  trailing: z.array(
    z.object({
      week: z.string(),
      index: z.number(),
    }),
  ),
  topThemes: z.array(z.string()),
});
export type DemandPulse = z.infer<typeof DemandPulseSchema>;

export const DealSchema = z.object({
  id: z.string(),
  type: z.enum(["MA", "JV", "Investment", "Partnership", "Reseller", "GTM"]),
  headline: z.string(),
  acquirer: z.string().optional(),
  target: z.string().optional(),
  partners: z.array(z.string()).default([]),
  layer: ValueLayerEnum,
  countries: z.array(GccCountryEnum).min(1),
  valueUsdM: z.number().nullable().optional(),
  status: z.enum(["Rumored", "Announced", "Pending", "Closed", "Cancelled"]),
  announcedAt: z.string(),
  rationale: z.string(),
  sources: z.array(SourceSchema).default([]),
});
export type Deal = z.infer<typeof DealSchema>;

export const PartnershipEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  layer: ValueLayerEnum,
  type: z.enum(["GTM", "Reseller", "JV", "Investment", "Codev", "MSA"]),
  weight: z.number().min(0).max(1),
  description: z.string().optional(),
  asOf: z.string(),
});
export type PartnershipEdge = z.infer<typeof PartnershipEdgeSchema>;

export const PartnershipNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: PlayerTypeEnum,
  countries: z.array(GccCountryEnum).default([]),
  layers: z.array(ValueLayerEnum).default([]),
});
export type PartnershipNode = z.infer<typeof PartnershipNodeSchema>;

export const PlayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: PlayerTypeEnum,
  countries: z.array(GccCountryEnum),
  layers: z.array(ValueLayerEnum),
  /** Strategic intensity 0-100 — how much momentum this player has. */
  momentum: z.number().min(0).max(100),
  watchlistTier: z.enum(["S", "A", "B", "C"]),
  notes: z.string().optional(),
  recentSignals: z.array(z.string()).default([]).describe("Signal IDs"),
});
export type Player = z.infer<typeof PlayerSchema>;

export const ValueMigrationSchema = z.object({
  asOf: z.string(),
  /** Per-layer share of total value/revenue/attention captured 0-100. */
  layerShare: z.array(
    z.object({
      layer: ValueLayerEnum,
      share: z.number().min(0).max(100),
      yoyDelta: z.number(),
    }),
  ),
  /** Directional flow narrative — where value is migrating. */
  flows: z.array(
    z.object({
      from: ValueLayerEnum,
      to: ValueLayerEnum,
      strength: z.number().min(0).max(1),
      description: z.string(),
    }),
  ),
});
export type ValueMigration = z.infer<typeof ValueMigrationSchema>;

export const SourceQualitySchema = z.object({
  asOf: z.string(),
  totalSourcesTracked: z.number(),
  byTier: z.array(
    z.object({
      tier: z.enum(["Tier1", "Tier2", "Tier3", "Primary", "Regulator"]),
      count: z.number(),
      avgCredibility: z.number(),
    }),
  ),
  topSources: z.array(
    z.object({
      name: z.string(),
      type: z.string(),
      signalsContributed: z.number(),
      credibility: z.number(),
    }),
  ),
});
export type SourceQuality = z.infer<typeof SourceQualitySchema>;

export const CalibrationSchema = z.object({
  asOf: z.string(),
  windowDays: z.number(),
  signalsIngested: z.number(),
  signalsPublished: z.number(),
  rejectionRate: z.number(),
  avgConfidence: z.number(),
  avgScore: z.number(),
  /** Hit rate of forecasts that played out as predicted (rolling). */
  forecastHitRate: z.number(),
  notes: z.string().optional(),
});
export type Calibration = z.infer<typeof CalibrationSchema>;

/* ────────────────────────────  Top-level snapshot  ───────────────────── */

export const SignalSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  generatedAt: z.string(),
  /** ISO date of the publication week (Monday). */
  weekOf: z.string(),
  topSignals: z.array(SignalSchema),
  rejectedSignals: z.array(RejectedSignalSchema),
  demandPulse: DemandPulseSchema,
  deals: z.array(DealSchema),
  partnership: z.object({
    nodes: z.array(PartnershipNodeSchema),
    edges: z.array(PartnershipEdgeSchema),
  }),
  watchlist: z.array(PlayerSchema),
  valueMigration: ValueMigrationSchema,
  sourceQuality: SourceQualitySchema,
  calibration: CalibrationSchema,
  executiveBrief: z.object({
    headline: z.string(),
    bullets: z.array(z.string()),
    risks: z.array(z.string()),
    opportunities: z.array(z.string()),
  }),
});
export type SignalSnapshot = z.infer<typeof SignalSnapshotSchema>;

/* ────────────────────────────  UI helper labels  ─────────────────────── */

export const VALUE_LAYER_LABEL: Record<ValueLayer, string> = {
  L1_Connectivity: "L1 · Connectivity",
  L2_Compute_DC: "L2 · Compute & DC",
  L3_Platforms_Cloud: "L3 · Platforms & Cloud",
  L4_Applications_AI: "L4 · Applications & AI",
  L5_Services_GBS: "L5 · Services & GBS",
};

export const VALUE_LAYER_SHORT: Record<ValueLayer, string> = {
  L1_Connectivity: "L1",
  L2_Compute_DC: "L2",
  L3_Platforms_Cloud: "L3",
  L4_Applications_AI: "L4",
  L5_Services_GBS: "L5",
};

export const COUNTRY_LABEL: Record<GccCountry, string> = {
  SA: "Saudi Arabia",
  AE: "United Arab Emirates",
  QA: "Qatar",
  OM: "Oman",
  BH: "Bahrain",
  KW: "Kuwait",
  GCC: "Pan-GCC",
};

export const COUNTRY_FLAG: Record<GccCountry, string> = {
  SA: "🇸🇦",
  AE: "🇦🇪",
  QA: "🇶🇦",
  OM: "🇴🇲",
  BH: "🇧🇭",
  KW: "🇰🇼",
  GCC: "🌐",
};
