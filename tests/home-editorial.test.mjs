import assert from "node:assert/strict"
import { test } from "node:test"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { approvedOpenInsights, latestIntelligence, publicationMonth, publicationPresentation } from "../src/lib/home-editorial.ts"
import { OPEN_INSIGHTS } from "../src/data/editorial.ts"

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
  assert.equal(publicationMonth("2026-10"), "October 2026")
  assert.equal(publicationMonth("2028-02-29"), "February 2028")
  for (const date of ["", "invalid", "2026-02-30", "2026-13-01", "2026-13", "2026-00", "2026-1-01", "2026-11-01T00:00:00Z"]) assert.equal(publicationMonth(date), null)
})

test("public research requires approval, a real visual, attribution, valid published date and a safe public link", () => {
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

test("only explicit public research PDF paths are accepted as relative links", () => {
  const permitted = insight("public-copy", "2026-10", { href: "/research/plm-issue-4-october-2026.pdf" })
  const rejected = ["//example.org/report.pdf", "/portal/report.pdf", "/review/library", "/admin", "/api/download", "/research/../portal/report.pdf", "/research/report.pdf?reader=someone", "/research/report.exe", "/research/subfolder/report.pdf"].map((href, i) => insight(`invalid-relative-${i}`, "2026-10", { href }))
  assert.deepEqual(approvedOpenInsights([permitted, ...rejected], "2026-12-08").map(item => item.id), ["public-copy"])
  assert.deepEqual(approvedOpenInsights([{ ...permitted, approved: false }], "2026-12-08"), [])
  assert.deepEqual(approvedOpenInsights([{ ...permitted, date: "2027-01" }], "2026-12-08"), [])
})

test("the first public PLM entry retains the verified original PDF and its edition metadata", () => {
  const plm = OPEN_INSIGHTS.find(item => item.id === "aeo-plm-issue-4-october-2026")
  assert.ok(plm)
  assert.equal(plm.approved, true)
  assert.equal(plm.attribution, "Athena Election Observatory")
  assert.equal(plm.date, "2026-10", "no exact publication day is invented")
  assert.equal(plm.edition, "Issue No. 4")
  assert.equal(plm.coveragePeriod, "26 September–25 October 2026")
  assert.equal(plm.evidenceCutoff, "2 November 2026")
  assert.ok(plm.description.split(/\s+/).length >= 30 && plm.description.split(/\s+/).length <= 50)
  const pdf = readFileSync(new URL(`../public${plm.href}`, import.meta.url))
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-")
  assert.equal(createHash("sha256").update(pdf).digest("hex"), "e17f958f7cb53a7c315d42217cce8bdadd153b4cef333ad54bd01a79f28a084a", "the already-public report must not be replaced with a different document")
  const cover = readFileSync(new URL(`../public${plm.visual.src}`, import.meta.url))
  assert.equal(cover.subarray(1, 4).toString(), "PNG")
  assert.equal(OPEN_INSIGHTS.some(item => item.stream === "election-matters" && item.approved), true, "the user expressly approved the recovered copy")
})

test("Election Matters uses the confirmed original copy and its shared institutional attribution", () => {
  const item = OPEN_INSIGHTS.find(item => item.id === "election-matters-weekly-issue-22")
  assert.ok(item)
  assert.equal(item.approved, true)
  assert.equal(item.date, "2026-11-30")
  assert.equal(item.coveragePeriod, "23–27 November 2026")
  assert.equal(item.evidenceCutoff, "25 November 2026, 19:00 WAT")
  assert.equal(item.attribution, "ClearPath Media · Powered by Athena Election Observatory")
  assert.ok(item.description.split(/\s+/).length >= 30 && item.description.split(/\s+/).length <= 50)
  const pdf = readFileSync(new URL(`../public${item.href}`, import.meta.url))
  assert.equal(createHash("sha256").update(pdf).digest("hex"), "b2ce7d365d2395c177bdfabf1bf290ca999faa7db5fdd4b1bdb3071a7581be65", "the planned label and all original report content are retained")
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
