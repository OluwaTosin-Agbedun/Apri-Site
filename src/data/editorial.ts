/** Portable public editorial content. Add only material cleared for publication. */
export const INSIGHT_STREAMS = [
  { id: "political-landscape-monitor", title: "Political Landscape Monitor", attribution: "Athena Election Observatory", description: "Monthly assessments of Nigeria's political, democratic and electoral environment." },
  { id: "election-matters", title: "Election Matters", attribution: "ClearPath Media · Powered by Athena Election Observatory", description: "Electoral developments, institutional assessments and evidence-based analysis." },
  { id: "africa-watch", title: "Africa Watch", attribution: "Africa and Comparative Perspectives", description: "Country assessments across Africa and relevant international comparators, including Brazil, São Tomé and Príncipe, and Morocco." },
  { id: "ositainsight", title: "OsitaInsight", attribution: "ClearPath Media", description: "Selected video perspectives on policy, regulation, institutions and Nigeria's political economy." },
] as const

export type EditorialVisual = { src: string; alt: string; credit: string }
export type OpenInsight = {
  id: string
  stream: (typeof INSIGHT_STREAMS)[number]["id"]
  title: string
  date: string
  edition?: string
  coveragePeriod?: string
  evidenceCutoff?: string
  sourceUrl?: string
  description: string
  attribution: string
  href: string
  visual: EditorialVisual
  approved: boolean
}
export type ClientEngagement = {
  id: string
  title: string
  description: string
  briefingType: "Board Political & Regulatory Risk Briefing" | "Strategy & Retreat Briefing"
  approved: boolean
}

/** Approved public copy only. Never paste a subscriber's analytical summary here. */
export type PublicationEditorial = {
  approved: boolean
  headline: string
  summary: string
  coveragePeriod?: string
  issueLabel?: string
}

// Only published public material belongs here. Never substitute a protected
// original, an email-gated review edition or a draft.
export const OPEN_INSIGHTS: readonly OpenInsight[] = [
  {
    id: "election-matters-weekly-issue-22",
    stream: "election-matters",
    title: "Candidate disputes and campaign violence test electoral readiness",
    date: "2026-11-30",
    edition: "Issue No. 22",
    coveragePeriod: "23–27 November 2026",
    evidenceCutoff: "25 November 2026, 19:00 WAT",
    description: "Unresolved candidate disputes are colliding with fixed electoral deadlines as campaign violence raises the stakes for Nigeria's 2027 elections. This edition examines the Delta Central nomination ruling, party divisions, INEC's mock accreditation preparations and questions over voter-register integrity, distinguishing reported developments from issues that remain unverified.",
    attribution: "ClearPath Media · Powered by Athena Election Observatory",
    href: "/research/election-matters-issue-22-november-2026.pdf",
    sourceUrl: "https://aeo.athenacentre.org/weekly/election-matters-weekly-issue-no-22",
    visual: {
      src: "/research/election-matters-issue-22-november-2026-cover.png",
      alt: "Election Matters Weekly, Issue No. 22 — original ClearPath Media and Athena Election Observatory cover",
      credit: "ClearPath Media · Powered by Athena Election Observatory",
    },
    // The user expressly confirmed publication of this already-public copy,
    // including the original cover's planned-edition wording.
    approved: true,
  },
  {
    id: "aeo-plm-issue-4-october-2026",
    stream: "political-landscape-monitor",
    title: "Election preparations advance as political violence intensifies",
    // The source specifies a month, not an exact publication day.
    date: "2026-10",
    edition: "Issue No. 4",
    coveragePeriod: "26 September–25 October 2026",
    evidenceCutoff: "2 November 2026",
    description: "Election preparations continued, but funding, access to the voter register and disputed candidate decisions remained unsettled. This edition examines how institutional uncertainty and more severe political violence are affecting the conditions for credible competition ahead of Nigeria's 2027 elections.",
    attribution: "Athena Election Observatory",
    href: "/research/plm-issue-4-october-2026.pdf",
    sourceUrl: "https://aeo.athenacentre.org/report/political-landscape-monitor-issue-4",
    visual: {
      src: "/research/plm-issue-4-october-2026-cover.png",
      alt: "Political Landscape Monitor, Issue No. 4, October 2026 — original AEO publication cover",
      credit: "Athena Election Observatory",
    },
    approved: true,
  },
]
// Awaiting approved engagement descriptions and the remaining original reports.
export const CLIENT_ENGAGEMENTS: readonly ClientEngagement[] = []
export const PUBLICATION_VISUALS: Readonly<Record<string, EditorialVisual>> = {}
// Key by the existing publication ID or slug. The saved title/description remain
// the fallback until the intelligence team clears edition-specific public copy.
export const PUBLICATION_EDITORIAL: Readonly<Record<string, PublicationEditorial>> = {}
