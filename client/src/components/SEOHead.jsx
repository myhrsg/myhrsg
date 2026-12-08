import { Helmet } from "react-helmet-async";

const SITE_NAME = "myHRSG";
export const BASE_URL = "https://myhrsg.org";
const DEFAULT_OG_IMAGE = `${BASE_URL}/logo-myHRSG.jpeg`;

/**
 * SEOHead — Reusable component for per-page SEO meta tags.
 *
 * @param {string} title — Page title (50–60 chars recommended for fullTitle)
 * @param {string} description — Meta description (140–160 chars recommended)
 * @param {string} path — Route path, e.g. "/membership"
 * @param {string} [ogImage] — Open Graph image URL (defaults to site logo)
 * @param {string} [ogType] — Open Graph type (defaults to "website")
 * @param {boolean} [noindex] — Set true for private/auth routes
 * @param {object} [structuredData] — Optional JSON-LD structured data object
 */
const SEOHead = ({
  title,
  description,
  path = "/",
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  noindex = false,
  structuredData = null,
}) => {
  const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "");
  const canonicalUrl = `${BASE_URL}${normalizedPath}`;
  const fullTitle =
    normalizedPath === "/" || title.toLowerCase().includes(SITE_NAME.toLowerCase())
      ? title
      : `${title} | ${SITE_NAME}`;
  const robotsContent = noindex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robotsContent} />
      <meta name="author" content="myHRSG" />
      <meta name="geo.region" content="IN" />
      <meta name="geo.placename" content="Pune, India" />
      {!noindex && <link rel="canonical" href={canonicalUrl} />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Structured Data (JSON-LD) */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;
