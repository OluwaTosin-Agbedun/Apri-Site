import type { OpenInsight, PublicationEditorial } from "../data/editorial"
import type { Publication } from "./publications"

/** OPEN is the existing verified-review classification, not proof of public access. */
export function latestIntelligence(publications: readonly Publication[]) {
  return publications
    .filter(publication => publication.isPublished && publication.visibility !== "OPEN")
    .sort((a, b) => (b.editionDate ?? "").localeCompare(a.editionDate ?? ""))
    .slice(0, 3)
}

export function publicationPresentation(publication: Publication, editorial?: PublicationEditorial) {
  const approved = editorial?.approved && editorial.headline.trim() && editorial.summary.trim()
  return {
    headline: approved ? editorial.headline : publication.title,
    // description is public copy; summary can contain protected analysis.
    description: approved ? editorial.summary : publication.description,
    coveragePeriod: approved ? editorial.coveragePeriod : undefined,
    issueLabel: approved ? editorial.issueLabel : undefined,
  }
}

export function publicationMonth(date: string) {
  if (!/^\d{4}-\d{2}(?:-\d{2})?$/.test(date)) return null
  const fullDate = date.length === 7 ? `${date}-01` : date
  const parsed = new Date(`${fullDate}T12:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== fullDate) return null
  return new Intl.DateTimeFormat("en-GB", {
    month: "long", year: "numeric", timeZone: "UTC",
  }).format(parsed)
}

/** Approval here means cleared for unrestricted public distribution, including its link. */
export function approvedOpenInsights(insights: readonly OpenInsight[], today = new Date().toISOString().slice(0, 10)) {
  return insights.filter(insight => {
    if (!insight.approved || !publicationMonth(insight.date) || insight.date > today) return false
    if (![insight.title, insight.description, insight.attribution, insight.visual.src, insight.visual.alt].every(value => value.trim())) return false
    // Approved public copies shipped with this site work on previews and the
    // production domain. No relative reader, review or API endpoint is accepted.
    if (/^\/research\/[a-z0-9][a-z0-9-]*\.pdf$/.test(insight.href)) return true
    try {
      const url = new URL(insight.href)
      return url.protocol === "https:" && !url.username && !url.password &&
        !/^\/(?:admin|portal|review)(?:\/|$)/i.test(url.pathname)
    } catch {
      return false
    }
  }).sort((a, b) => b.date.localeCompare(a.date))
}
