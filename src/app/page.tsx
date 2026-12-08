import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import PublicationCover from "@/components/PublicationCover"
import SiteHeader from "@/components/SiteHeader"
import SiteFooter from "@/components/SiteFooter"
import { CONTACT_EMAIL } from "@/config"
import { BOARDROOM_OFFERINGS } from "@/data/services"
import { TEAM_MEMBERS } from "@/data/team"
import {
  CLIENT_ENGAGEMENTS, OPEN_INSIGHTS, PUBLICATION_EDITORIAL, PUBLICATION_VISUALS,
  type OpenInsight,
} from "@/data/editorial"
import { currentBrandCopy } from "@/lib/brand"
import { publicMetadata } from "@/lib/seo"
import { accessNotice } from "@/lib/delivery"
import { getPublishedPublications, type Publication } from "@/lib/publications"
import { getPublicationCovers } from "@/lib/publication-covers"
import { coverKey, type PublicationCover as Cover } from "@/lib/publication-cover"
import { getTeamImages } from "@/lib/team-images"
import {
  approvedOpenInsights, latestIntelligence, publicationMonth, publicationPresentation,
} from "@/lib/home-editorial"
import styles from "./home.module.css"

export const revalidate = 300
export const metadata: Metadata = publicMetadata("/")
const boardBriefingHref = `/request-briefing?type=${encodeURIComponent("Board Political & Regulatory Risk Briefing")}`

function PublicationCard({ doc, cover }: { doc: Publication; cover?: Cover | null }) {
  const visual = cover ?? PUBLICATION_VISUALS[doc.id] ?? PUBLICATION_VISUALS[doc.slug]
  const copy = publicationPresentation(doc, PUBLICATION_EDITORIAL[doc.id] ?? PUBLICATION_EDITORIAL[doc.slug])
  const date = doc.editionDate && publicationMonth(doc.editionDate)
  return (
    <article className={styles.edition}>
      <PublicationCover cover={visual} className={styles.cover} />
      <div className={styles.editionCopy}>
        <div className={styles.editionMeta}>
          <span>{currentBrandCopy(doc.kicker || doc.productLine)}</span>
          {copy.issueLabel && <span>{copy.issueLabel}</span>}
          {date && <time dateTime={doc.editionDate!}>{date}</time>}
        </div>
        <h3><Link href={`/publications/${doc.slug}`}>{currentBrandCopy(copy.headline)}</Link></h3>
        <p className={styles.excerpt}>{currentBrandCopy(copy.description)}</p>
        {copy.coveragePeriod && <p className={styles.credit}>Coverage: {copy.coveragePeriod}</p>}
        <div className={styles.editionActions}>
          <Link href={`/publications/${doc.slug}`}>Explore this edition</Link>
          {/* The portal checks the signed-in reader and assigned publications. */}
          <Link href="/portal">Subscriber access</Link>
        </div>
        {doc.attribution && <p className={styles.credit}>{currentBrandCopy(doc.attribution)}</p>}
      </div>
    </article>
  )
}

function InsightCard({ item, video = false }: { item: OpenInsight; video?: boolean }) {
  return (
    <article className={video ? styles.videoInsight : styles.insight}>
      <a href={item.href} className={styles.visualLink} aria-label={item.title}>
        <Image src={item.visual.src} alt={item.visual.alt} width={640} height={video ? 360 : 904} unoptimized className={video ? styles.insightImage : styles.insightCover} />
      </a>
      <div className={styles.insightCopy}>
      <p className={styles.credit}>{item.attribution}{item.edition && ` · ${item.edition}`} · <time dateTime={item.date}>{publicationMonth(item.date)}</time></p>
      {item.coveragePeriod && <p className={styles.credit}>Reporting period: {item.coveragePeriod}</p>}
      <h3><a href={item.href}>{item.title}</a></h3>
      <p className={styles.body}>{item.description}</p>
      <a href={item.href} className={styles.textLink}>{video ? "Watch episode" : "Read analysis"}</a>
      {item.visual.credit && item.visual.credit !== item.attribution && <p className={styles.credit}>{item.visual.credit}</p>}
      </div>
    </article>
  )
}

export default async function HomePage() {
  const [documents, covers, teamImages] = await Promise.all([
    getPublishedPublications(), getPublicationCovers(), getTeamImages(),
  ])
  const latest = latestIntelligence(documents)
  // Public research comes from explicitly cleared editorial records. Existing
  // OPEN/review records are never relabelled as freely accessible research.
  const insights = approvedOpenInsights(OPEN_INSIGHTS)
  const featuredPlm = insights.find(item => item.stream === "political-landscape-monitor")
  const publicResearch = insights.filter(item => item.stream !== "ositainsight" && item.id !== featuredPlm?.id).slice(0, 3)
  const perspectives = insights.filter(item => item.stream === "ositainsight").slice(0, 2)
  const engagements = CLIENT_ENGAGEMENTS.filter(item => item.approved).slice(0, 2)

  return (
    <div className={`min-h-screen bg-background ${styles.home}`}>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className={styles.main}>
        <header className={styles.hero}>
          <div>
            <h1>Built for consequential decisions.</h1>
            <p className={styles.positioning}>Understanding power. Informing strategy.</p>
          </div>
          <div className={styles.heroCopy}>
            <p>Independent political and regulatory intelligence, and confidential advisory for boards, executives and institutions operating in Nigeria.</p>
            <div className={styles.heroActions}>
              <Link href="/publications" className={styles.primaryButton}>Explore Our Intelligence</Link>
              <Link href={boardBriefingHref} className={styles.secondaryButton}>Request a Board Briefing</Link>
            </div>
          </div>
        </header>

        {featuredPlm && (
          <section id="featured-research" aria-labelledby="featured-research-heading" className={styles.featuredResearch}>
            <PublicationCover cover={featuredPlm.visual} className={styles.featuredCover} />
            <div>
              <p className={styles.researchLabel}>Public research · Athena Election Observatory</p>
              <h2 id="featured-research-heading">{featuredPlm.title}</h2>
              <p className={styles.credit}>Political Landscape Monitor{featuredPlm.edition && ` · ${featuredPlm.edition}`} · <time dateTime={featuredPlm.date}>{publicationMonth(featuredPlm.date)}</time></p>
              {featuredPlm.coveragePeriod && <p className={styles.credit}>Reporting period: {featuredPlm.coveragePeriod}{featuredPlm.evidenceCutoff && ` · Evidence cutoff: ${featuredPlm.evidenceCutoff}`}</p>}
              <p className={styles.body}>{featuredPlm.description}</p>
              <a href={featuredPlm.href} className={styles.textLink}>Read public report</a>
            </div>
          </section>
        )}

        <section id="publications" aria-labelledby="latest-intelligence" className={styles.section}>
          <div className={styles.sectionHeading}>
            <h2 id="latest-intelligence">Latest Intelligence</h2>
            <Link href="/publications" className={styles.textLink}>Explore our publications</Link>
          </div>
          {latest.length > 0 ? (
            <div id="subscriber-intelligence" className={styles.editions}>
              {latest.map(doc => <PublicationCard key={doc.id} doc={doc} cover={covers.get(coverKey("publication", doc.id)!)} />)}
            </div>
          ) : (
            <p className={styles.body}>Explore our intelligence publications or speak with our team about the developments affecting your organisation.</p>
          )}
        </section>

        <section id="boardroom" aria-labelledby="boardroom-heading" className={styles.boardroom}>
          <div className={styles.sectionHeading}>
            <h2 id="boardroom-heading">Intelligence for the Boardroom</h2>
            <span className={styles.confidential}>Private &amp; confidential</span>
          </div>
          <p className={styles.boardIntro}>Political and regulatory insight, tailored to the decisions facing your organisation.</p>
          <div className={styles.boardroomList}>
            {BOARDROOM_OFFERINGS.map(offering => (
              <article key={offering.briefingType}>
                <h3>{offering.title}</h3>
                <p>{offering.description}</p>
                <Link href={`/request-briefing?type=${encodeURIComponent(offering.briefingType)}`}>{offering.ctaLabel}</Link>
              </article>
            ))}
          </div>
          <Link href="/services" className={styles.darkLink}>All board and advisory services</Link>
        </section>

        {engagements.length > 0 && (
          <section id="client-engagements" aria-labelledby="engagements-heading" className={styles.section}>
            <div className={styles.sectionHeading}><h2 id="engagements-heading">Selected Advisory Engagements</h2></div>
            <div className={styles.engagements}>
              {engagements.map(item => (
                <article key={item.id}>
                  <h3>{item.title}</h3><p className={styles.body}>{item.description}</p>
                  <Link href={`/request-briefing?type=${encodeURIComponent(item.briefingType)}`} className={styles.textLink}>Commission a similar briefing</Link>
                </article>
              ))}
            </div>
          </section>
        )}

        {publicResearch.length > 0 && (
          <section id="open-insights" aria-labelledby="open-insights-heading" className={styles.section}>
            <div className={styles.sectionHeading}>
              <h2 id="open-insights-heading">Open Insights</h2>
              <Link href="/open-insights" className={styles.textLink}>Explore public research</Link>
            </div>
            <div className={styles.insights}>{publicResearch.map(item => <InsightCard key={item.id} item={item} />)}</div>
          </section>
        )}

        {perspectives.length > 0 && (
          <section id="perspectives" aria-labelledby="perspectives-heading" className={styles.perspectives}>
            <div className={styles.sectionHeading}>
              <h2 id="perspectives-heading">Perspectives from Our People</h2>
              <p className={styles.confidential}>OsitaInsight · ClearPath Media</p>
            </div>
            <div className={styles.perspectiveGrid}>{perspectives.map(item => <InsightCard key={item.id} item={item} video />)}</div>
          </section>
        )}

        <section id="athena-approach" aria-labelledby="approach-heading" className={styles.section}>
          <div className={styles.sectionHeading}>
            <h2 id="approach-heading">The Athena Approach</h2>
            <p className={styles.positioning}>Signal. Interpretation. Implication.</p>
          </div>
          <div className={styles.approach}>
            <div><h3>What changed</h3><p>Identify material political, policy and regulatory developments that could affect your operating environment.</p></div>
            <div><h3>Why it matters</h3><p>Assess their implications for business strategy, investment decisions, sector exposure and institutional risk.</p></div>
            <div><h3>What to watch</h3><p>Identify emerging risks and indicators of change so decision-makers can prepare and respond.</p></div>
          </div>
        </section>

        <section id="intelligence-team" aria-labelledby="team-heading" className={styles.section}>
          <div className={styles.sectionHeading}>
            <h2 id="team-heading">Our Leadership &amp; Intelligence Team</h2>
            <Link href="/team" className={styles.textLink}>Meet the full team</Link>
          </div>
          <div className={styles.teamGrid}>
            {TEAM_MEMBERS.slice(0, 4).map(member => {
              const image = teamImages.get(member.key)
              return (
                <article key={member.key} className={styles.teamMember}>
                  {image && <Image src={image.imageUrl} alt={image.altText || `Portrait of ${member.name}`} width={240} height={300} unoptimized className={styles.portrait} />}
                  <div>
                    <h3>{member.name}</h3>
                    <p className={styles.teamRole}>{member.apriRole.replace(", Athena Strategic Advisory", "")}</p>
                    <p className={styles.body}>{member.biography[0]}</p>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section id="access" aria-labelledby="subscription-heading" className={styles.section}>
          <div className={styles.contact}>
            <div>
              <h2 id="subscription-heading">Continuing Intelligence</h2>
              <p className={styles.body}>Regular analysis of political and regulatory developments, with intelligence tailored to support institutional and business decisions.</p>
              <Link href="/access" className={styles.textLink}>Discuss a subscription</Link>
            </div>
            <div id="contact">
              <h2>Contact Athena Strategic Advisory</h2>
              <p className={styles.body}>For briefing enquiries, subscriptions or help accessing a publication, contact our team.</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className={styles.textLink}>{CONTACT_EMAIL}</a>
              <p className={styles.body}>Existing and invited readers: <Link href="/portal" className={styles.textLink}>Client Portal</Link></p>
            </div>
          </div>
          <details className={styles.accessNote}>
            <summary>Reader access and confidentiality</summary>
            <p>{accessNotice()}</p>
          </details>
        </section>
        <SiteFooter />
      </main>
    </div>
  )
}
