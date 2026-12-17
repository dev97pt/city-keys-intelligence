import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { build, loadEnv, type Plugin } from "vite";
import type { PageRequest, RenderedPage } from "./types";

const SITE = "https://www.kingsncompany.com/KTTC";

type Country = { slug: string; is_active: boolean; cities: { slug: string; name: string }[] };

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const replace = (html: string, pattern: RegExp, value: string) => {
  if (!pattern.test(html)) throw new Error(`public-pages: ${pattern} not found in index.html`);
  return html.replace(pattern, () => value);
};

/**
 * After the build, writes one HTML file per public page with its text, title, description and
 * main address already in it, so it can be read before (or without) running JavaScript.
 * The browser then takes the page over as usual. Every other address gets `app.html`, an
 * empty page that fills itself in the browser (see the rewrites in vercel.json).
 *
 * A destination added or changed later still shows correctly to visitors;
 * its ready-made file is refreshed at the next build.
 */
export function publicPages(mode: string): Plugin {
  let root = process.cwd();
  let outDir = "dist";
  let isServerBuild = false;
  return {
    name: "public-pages",
    apply: "build",
    configResolved: (config) => {
      root = config.root;
      outDir = path.resolve(root, config.build.outDir);
      isServerBuild = Boolean(config.build.ssr);
    },
    async closeBundle() {
      if (isServerBuild) return;
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      fs.writeFileSync(path.join(outDir, "app.html"), template);
      for (const page of await renderPages(root, mode, [
        { route: "/" },
        { route: "/privacy" },
        { route: "/terms" },
        ...(await destinations(mode)),
      ])) {
        const file = path.join(outDir, page.route, "index.html");
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, toHtml(template, page));
      }
    },
  };
}

function toHtml(template: string, { route, html: body, meta, data }: RenderedPage) {
  if (!meta) throw new Error(`public-pages: ${route} has no title`);
  const title = escape(meta.title);
  const description = escape(meta.description);
  const url = SITE + (route === "/" ? "" : route);
  let html = template;
  html = replace(html, /<title>.*?<\/title>/, `<title>${title}</title>\n    <link rel="canonical" href="${url}" />`);
  html = replace(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`);
  html = replace(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`);
  html = replace(html, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${title}" />`);
  html = replace(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`);
  html = replace(html, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${description}" />`);
  const json = data
    ? `\n    <script id="page-data" type="application/json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`
    : "";
  return replace(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>${json}`);
}

/** Builds a server version of the app and renders the pages with it, in a separate process. */
async function renderPages(root: string, mode: string, requests: PageRequest[]): Promise<RenderedPage[]> {
  const work = path.join(root, "node_modules/.public-pages");
  fs.rmSync(work, { recursive: true, force: true });
  await build({
    root,
    mode,
    logLevel: "warn",
    build: { ssr: "src/entry-server.tsx", outDir: work, copyPublicDir: false },
  });
  const result = path.join(work, "pages.json");
  execFileSync(process.execPath, [path.join(root, "build/render.mjs"), path.join(work, "entry-server.js"), result], {
    input: JSON.stringify(requests),
    stdio: ["pipe", "inherit", "inherit"],
  });
  return JSON.parse(fs.readFileSync(result, "utf8"));
}

/** Destination pages with their data. A failure leaves them out rather than stopping the build. */
async function destinations(mode: string): Promise<PageRequest[]> {
  const env = { ...loadEnv(mode, process.cwd(), "VITE_"), ...process.env };
  try {
    const response = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/countries?select=*,cities(*)&is_active=eq.true&order=name`, {
      headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`countries: ${response.status}`);
    const rows = (await response.json()) as Country[];
    // Keys and shapes match src/lib/destinations.ts.
    const countries = rows.map(({ cities: _cities, ...country }) => country);
    return [
      { route: "/explore", queries: [[["countries", "active"], countries]] },
      ...rows.flatMap(({ cities, ...country }): PageRequest[] => {
        const sorted = [...cities].sort((a, b) => a.name.localeCompare(b.name));
        const queries: PageRequest["queries"] = [[["country", country.slug], { country, cities: sorted }]];
        return [
          { route: `/explore/${country.slug}`, queries },
          ...sorted.map((city) => ({ route: `/explore/${country.slug}/${city.slug}`, queries })),
        ];
      }),
    ];
  } catch (error) {
    console.warn("public-pages: destinations left out.", error);
    return [];
  }
}
