// Turns the client build into finished HTML, one file per page, so the site reads without JavaScript,
// loads fast and needs no server rewrites. Runs at the end of `npm run build`.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const { allPages, profile, render, site } = await import("../.ssr/entry-server.js");
const dist = new URL("../dist/", import.meta.url);
const read = (path) => readFile(new URL(path, dist), "utf8");
const write = async (path, text) => {
  const target = new URL(path, dist);
  await mkdir(dirname(target.pathname), { recursive: true });
  await writeFile(target, text);
};

const base = process.env.BASE_PATH ?? "/";
const origin = (process.env.SITE_URL ?? site.url).replace(/\/$/, "");
const template = await read("index.html");
const manifest = JSON.parse(await read(".vite/manifest.json"));
const font = (await readdir(new URL("assets/", dist))).find((file) => file.startsWith("mona-sans-latin-wdth"));

const sources = {
  "/": "src/pages/home.tsx",
  "/work/bearing-health-monitoring/": "src/pages/bearing.tsx",
  "/work/image-caption-generator/": "src/pages/captions.tsx",
  "/work/alumnihub/": "src/pages/alumnihub.tsx",
  "/404": "src/pages/not-found.tsx",
};
const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function chunks(key, seen = new Set()) {
  if (seen.has(key) || !manifest[key]) return seen;
  seen.add(key);
  manifest[key].imports?.forEach((next) => chunks(next, seen));
  return seen;
}

const rendered = new Map();
for (const page of allPages) rendered.set(page.path, await render(page));

for (const page of allPages) {
  const source = sources[page.path];
  if (!manifest[source]) throw new Error(`No built chunk for ${page.path}`);
  const title = escape(page.title);
  const description = escape(page.description);
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="${page.path === "/" ? "profile" : "article"}" />`,
    `<link rel="preload" href="${base}assets/${font}" as="font" type="font/woff2" crossorigin />`,
    ...[...chunks(source)].map((key) => `<link rel="modulepreload" crossorigin href="${base}${manifest[key].file}" />`),
  ];
  if (page.path === "/") {
    const person = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.name,
      email: `mailto:${profile.email}`,
      description: page.description,
      affiliation: { "@type": "CollegeOrUniversity", name: "National Institute of Technology Sikkim" },
      sameAs: [profile.github, profile.linkedin],
      ...(origin && { url: origin }),
    };
    head.push(`<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>`);
  }
  if (page.path === "/404") head.push(`<meta name="robots" content="noindex" />`);
  else if (origin) {
    head.push(
      `<link rel="canonical" href="${origin}${page.path}" />`,
      `<meta property="og:url" content="${origin}${page.path}" />`,
      `<meta property="og:image" content="${origin}/og.jpg" />`,
      `<meta property="og:image:alt" content="A mountain range drawn from vibration data, glowing before sunrise, in front of the words: I build software that pays attention." />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
    );
  }
  const html = template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head.join("\n    "))
    .replace(/(name="theme-color" content=")[^"]*/, `$1${page.theme}`)
    .replace('<div id="root"><!--app--></div>', () => `<div id="root" data-page="${page.path}">${rendered.get(page.path)}</div>`);
  await write(page.path === "/404" ? "404.html" : `.${page.path}index.html`, html);
}

if (origin) {
  const urls = allPages.filter((page) => page.path !== "/404").map((page) => `  <url><loc>${origin}${page.path}</loc></url>`);
  await write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
}
await write("robots.txt", `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ""}`);
await rm(new URL(".vite/", dist), { recursive: true });

console.log(`Prerendered ${allPages.length} pages.`);
if (!origin) console.log("site.url is empty in src/content.ts, so canonical links, the sharing image and the sitemap were left out.");
