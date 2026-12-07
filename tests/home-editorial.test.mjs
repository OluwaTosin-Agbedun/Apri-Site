import assert from "node:assert/strict"
import { test } from "node:test"
import { readFileSync } from "node:fs"
import { approvedOpenInsights, latestIntelligence, publicationMonth, publicationPresentation } from "../src/lib/home-editorial.ts"

const edition = (id, date, overrides = {}) => ({
  id, editionDate: date, isPublished: true, visibility: "L2",
  title: `Saved public title ${id}`, description: "Approved public description.",
  summary: "PROTECTED ANALYTICAL FINDINGS", papermarkLink: "PRIVATE DOCUMENT LINK",
  ...overrides,
})
const insight = (id, date, overrides = {}) => ({
  id, date, stream: "political-landscape-monitor", title: "Approved research theme",
  description: "Cleared public description", attribution: "Athena Election Observatory",
  href: "https://research.example.org/public/report.pdf", approved: true,
  visual: { src: "/approved-cover.png", alt: "Actual approved cover", credit: "AEO" },
  ...overrides,
})

test("homepage selects the newest three published subscriber editions without promoting legacy review records", () => {
  const docs = [edition("old", "2026-05-01"), edition("second", "2026-10-01"), edition("latest", "2026-11-30"), edition("third", "2026-09-01"), edition("review", "2026-12-01", { visibility: "OPEN" }), edition("draft", "2026-12-02", { isPublished: false })]
  const original = [...docs]
  assert.deepEqual(latestIntelligence(docs).map(doc => doc.id), ["latest", "second", "third"])
  assert.deepEqual(docs, original)
  assert.deepEqual(latestIntelligence([]), [])
})

test("public presentation never uses protected summaries or document URLs", () => {
  const doc = edition("one", "2026-11-01")
  const copy = publicationPresentation(doc)
  assert.equal(copy.headline, doc.title)
  assert.equal(copy.description, doc.description)
  assert.doesNotMatch(JSON.stringify(copy), /PROTECTED|PRIVATE/)
  const draft = { approved: false, headline: "Unapproved theme", summary: "Unapproved summary" }
  assert.deepEqual(publicationPresentation(doc, draft), copy)
  const approved = { approved: true, headline: "Policy shifts and operating exposure", summary: "Approved issue-specific public summary.", coveragePeriod: "October 2026", issueLabel: "Issue 03" }
  assert.deepEqual(publicationPresentation(doc, approved), { headline: approved.headline, description: approved.summary, coveragePeriod: approved.coveragePeriod, issueLabel: approved.issueLabel })
  assert.deepEqual(publicationPresentation(doc, { ...approved, headline: " " }), copy)
})

test("publication dates are readable month/year and malformed dates never crash the homepage", () => {
  assert.equal(publicationMonth("2026-11-30"), "November 2026")
  assert.equal(publicationMonth("2028-02-29"), "February 2028")
  for (const date of ["", "invalid", "2026-02-30", "2026-13-01", "2026-1-01", "2026-11-01T00:00:00Z"]) assert.equal(publicationMonth(date), null)
})

test("public research requires approval, a real visual, attribution, valid published date and a public HTTPS link", () => {
  const approved = insight("approved", "2026-11-30")
  const items = [
    insight("draft", "2026-12-01", { approved: false }),
    insight("future", "2026-12-08"),
    insight("bad-date", "2026-02-30"),
    insight("no-attribution", "2026-11-01", { attribution: " " }),
    insight("no-cover", "2026-11-01", { visual: { src: "", alt: "", credit: "" } }),
    ...["javascript:alert(1)", "http://research.example.org/report", "https://user:password@research.example.org/report", "https://athenaadvisory.ng/review/library", "https://athenaadvisory.ng/portal/read/123", "https://athenaadvisory.ng/admin"].map((href, i) => insight(`unsafe-${i}`, "2026-11-01", { href })),
    insight("older", "2026-10-01"), approved,
  ]
  assert.deepEqual(approvedOpenInsights(items, "2026-12-07").map(item => item.id), ["approved", "older"])
  assert.deepEqual(approvedOpenInsights([], "2026-12-07"), [])
})

test("homepage has no review promotion, while enquiry preselection and existing reader routes remain", () => {
  const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
  const page = read("src/app/page.tsx")
  assert.doesNotMatch(page, /href="\/review|review-editions|complimentary-review|Request Complimentary|Access review copy|getReviewLibrary/)
  assert.match(page, /href="\/portal"/)
  assert.match(page, /href=\{boardBriefingHref\}/)
  assert.match(page, /featuredPlm &&/)
  assert.match(page, /Athena Election Observatory/)
  assert.match(page, /ClearPath Media/)
  assert.match(read("src/app/publications/page.tsx"), /getReviewPublicationArchive/)
  assert.match(read("src/app/review/page.tsx"), /export default/)
  assert.doesNotMatch(read("src/data/services.ts"), /scenario planning/i)
})
