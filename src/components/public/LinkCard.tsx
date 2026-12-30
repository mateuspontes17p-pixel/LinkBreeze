import type { LinkRow } from "@/server/queries";
import type { PageRow } from "@/server/queries";
import { buildLinkCardHtml, type LinkCardTheme } from "@/components/public/build-link-card";

interface LinkCardProps {
  link: LinkRow;
  index: number;
  theme: LinkCardTheme;
  /** Extra entrance delay (ms) — used to continue the stagger across sections. */
  baseDelayMs?: number;
  /** Page slug — resolves native vCard links to /api/vcard/<slug>. */
  pageSlug?: string | null;
  /** Page row + origin — builds the vcard contact-card modal. */
  page?: PageRow | null;
  origin?: string;
  /** Page footerText — the source for 'page' popup footers. */
  pageFooterText?: string | null;
  /** Link-Lock: visitor has no valid unlock cookie — render the gate. */
  locked?: boolean;
  /** Link-Lock: last unlock attempt failed — show the error hint. */
  lockError?: boolean;
  /** Page layout variant - "mosaico" renders the Bento tile + grid wrapper. */
  layout?: string;
  /** Grid span for the mosaico tile wrapper, e.g. "2x1", "2x2", "4x1". */
  tileSpan?: string;
}

/**
 * Pure Server Component — zero client JavaScript.
 *
 * The anchor is emitted as a raw HTML string via dangerouslySetInnerHTML so
 * that the inline `onclick` (using navigator.sendBeacon) survives into the
 * static HTML untouched. This keeps the public page 100% client-JS-free while
 * still tracking outbound clicks.
 */
export function LinkCard({
  link,
  index,
  theme,
  baseDelayMs = 0,
  pageSlug,
  page,
  origin,
  pageFooterText,
  socialProof,
  locked = false,
  lockError = false,
  layout,
  tileSpan,
}: LinkCardProps & { socialProof?: { showLinks: boolean; min: number } }) {
  const html = buildLinkCardHtml({ link, theme, index, baseDelayMs, pageSlug, page, origin, pageFooterText, socialProof, locked, lockError, layout, tileSpan });

  if (layout === "mosaico") {
    const [col = "2", row = "1"] = (tileSpan ?? "2x1").split("x");
    return (
      <div
        className="lb-mosaico-tile"
        style={{ gridColumn: `span ${col}`, gridRow: `span ${row}` }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
