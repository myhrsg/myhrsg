import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientDir = path.resolve(__dirname, "..");
const distDir = path.join(clientDir, "dist");
const publicDir = path.join(clientDir, "public");
const ssrDir = path.join(distDir, "server");

const BASE_URL = "https://myhrsg.org";

const PUBLIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/membership", changefreq: "monthly", priority: "0.9" },
  { path: "/corporate-membership", changefreq: "monthly", priority: "0.9" },
  { path: "/trainer-membership", changefreq: "monthly", priority: "0.9" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/events", changefreq: "weekly", priority: "0.8" },
  { path: "/hr-certifications", changefreq: "monthly", priority: "0.8" },
  { path: "/articles", changefreq: "weekly", priority: "0.8" },
  { path: "/partners", changefreq: "monthly", priority: "0.7" },
  { path: "/quiz", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "yearly", priority: "0.6" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.4" },
];

/**
 * Extracts React 19 hoisted head tags (<title>, <meta>, <link>, JSON-LD <script>)
 * from rendered SSR markup so they live cleanly inside <head> without duplicates.
 */
function extractHeadTags(rawHtml, helmet) {
  let cleanHtml = rawHtml;
  const extractedTags = [];

  const helmetTags = [
    helmet?.title?.toString() || "",
    helmet?.meta?.toString() || "",
    helmet?.link?.toString() || "",
    helmet?.script?.toString() || "",
  ]
    .filter(Boolean)
    .join("\n  ");

  if (helmetTags) {
    extractedTags.push(helmetTags);
  }

  const tagPatterns = [
    /<title[^>]*>[\s\S]*?<\/title>/gi,
    /<meta\b[^>]*\/?>/gi,
    /<link\b[^>]*rel="(?:canonical|preload)"[^>]*\/?>/gi,
    /<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi,
  ];

  for (const regex of tagPatterns) {
    cleanHtml = cleanHtml.replace(regex, (match) => {
      // Avoid duplicating if Helmet already captured this exact tag
      if (!helmetTags.includes(match)) {
        extractedTags.push(match);
      }
      return "";
    });
  }

  return {
    cleanHtml,
    headTags: extractedTags.join("\n  "),
  };
}

async function run() {
  const templatePath = path.join(distDir, "index.html");
  const template = fs.readFileSync(templatePath, "utf8");

  const serverEntryPath = path.join(ssrDir, "entry-server.js");
  const { render } = await import(pathToFileURL(serverEntryPath).href);

  for (const route of PUBLIC_ROUTES) {
    const { html: rawAppHtml, helmet } = render(route.path);
    const { cleanHtml: appHtml, headTags } = extractHeadTags(rawAppHtml, helmet);

    let pageHtml = template;

    // Replace default SEO block with route-specific tags
    if (headTags) {
      pageHtml = pageHtml.replace(
        /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,
        `<!-- SEO_HEAD_START -->\n  ${headTags}\n  <!-- SEO_HEAD_END -->`
      );
    }

    // Inject prerendered HTML into #root
    pageHtml = pageHtml.replace(
      '<div id="root"></div>',
      `<div id="root">${appHtml}</div>`
    );

    const outFile =
      route.path === "/"
        ? path.join(distDir, "index.html")
        : path.join(distDir, `${route.path.replace(/^\//, "")}.html`);

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, pageHtml, "utf8");
    console.log(`Prerendered ${route.path} -> ${path.relative(clientDir, outFile)}`);
  }

  // Generate sitemap.xml in both public/ and dist/
  const lastmod = new Date().toISOString().split("T")[0];
  const urlEntries = PUBLIC_ROUTES.map(
    (r) => `  <url>
    <loc>${BASE_URL}${r.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ).join("\n");

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;

  fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemapXml, "utf8");
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");
  console.log("Generated sitemap.xml in public/ and dist/");

  // Remove SSR server bundle from dist/ so it isn't served publicly
  fs.rmSync(ssrDir, { recursive: true, force: true });
  console.log("Cleaned up dist/server/");
}

run().catch((err) => {
  console.error("Prerender failed:", err);
  process.exit(1);
});
