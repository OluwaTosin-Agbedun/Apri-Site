import Link from "next/link"
import { CONTACT_EMAIL } from "@/config"
import { siteOrigin } from "@/lib/site-config"
import styles from "./SiteFooter.module.css"

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div>
          <p className={styles.identity}>Athena Strategic Advisory</p>
          <p>Political &amp; Regulatory Intelligence</p>
          <a href={siteOrigin()}>{new URL(siteOrigin()).hostname}</a>
        </div>
        <div>
          <p className={styles.label}>Enquiries &amp; reader support</p>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <p>For subscriptions, briefings and publication access.</p>
          <Link href="/portal">Client Portal</Link>
        </div>
      </div>
      <p className={styles.confidentiality}>
        Subscriber intelligence is provided to authorised named readers. Please respect the confidentiality and circulation terms of each publication.
      </p>
      <div className={styles.bottom}>
        <p>&copy; {new Date().getFullYear()} Athena Strategic Advisory</p>
        <nav aria-label="Footer navigation">
          <Link href="/team">Our Intelligence Team</Link>
          <Link href="/terms">Terms of use &amp; reader access</Link>
          <Link href="/privacy">Privacy Notice</Link>
        </nav>
      </div>
    </footer>
  )
}
