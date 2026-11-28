// Builds /videos/<slug>/index.html for every entry in notes-data.mjs, plus sitemap.xml.
// Usage (from the repo root): node tools/build-notes.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { videos } from "./notes-data.mjs";

const SITE = "https://flossandflora.com";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const longDate = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const words = (s) => `${Math.floor(s / 60)} min ${s % 60} sec`;
const iso = (s) => `PT${Math.floor(s / 60)}M${s % 60}S`;

const PLAY = `<svg class="play" viewBox="0 0 68 48" aria-hidden="true"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3S12.8.3 7.5 1.7a8.5 8.5 0 0 0-6 6C0 13 0 24 0 24s0 11 1.5 16.3a8.5 8.5 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C68 35 68 24 68 24s0-11-1.5-16.3z" fill="#c4302b"/><path d="M27 34V14l18 10z" fill="#fff"/></svg>`;

const card = (v) => `      <article class="video">
        <button class="player" data-id="${v.id}" aria-label="Play: ${esc(v.title)}">
          <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy">
          ${PLAY}
          <span class="dur">${clock(v.seconds)}</span>
        </button>
        <div class="meta">
          <h3><a href="/videos/${v.slug}/">${esc(v.title)}</a></h3>
          <p>${esc(v.blurb)}</p>
          <a class="notes" href="/videos/${v.slug}/">Read the video notes →</a>
        </div>
      </article>`;

function page(v) {
  const url = `${SITE}/videos/${v.slug}/`;
  const others = videos.filter((o) => o.slug !== v.slug);
  const ld = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.metaDescription,
    thumbnailUrl: [`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`],
    uploadDate: v.published,
    duration: iso(v.seconds),
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    author: { "@type": "Person", name: "Anya Johnson", jobTitle: "Registered Dental Hygienist" },
  };
  const takeaways = v.takeaways.map((t) => `          <li><span>${esc(t.text)} ${t.src
    ? `<a class="src" href="#source-${t.src}">Source ${t.src}</a>`
    : `<span class="src">From the video</span>`}</span></li>`).join("\n");
  const c = v.checklist;
  const items = c.items.map((it, i) => `          <label><input type="checkbox" id="check-${i + 1}"><span>${esc(it)}</span></label>`).join("\n");
  const sources = v.sources.map((s, i) => `          <li id="source-${i + 1}">
            <a class="title" href="${esc(s.url)}" target="_blank" rel="noopener">${i + 1}. ${esc(s.title)}</a>
            <span class="pub">${esc(s.pub)}</span>
            <p>${esc(s.found)}</p>
          </li>`).join("\n");
  const extra = v.extraSources ? `
        <p class="small">${esc(v.extraSources.title)}: ${v.extraSources.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" · ")}</p>` : "";

  return `<!doctype html>
<html lang="en">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-VE34RXBSY8"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-VE34RXBSY8');
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(v.title)} · Floss and Flora</title>
<meta name="description" content="${esc(v.metaDescription)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="video.other">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(v.title)}">
<meta property="og:description" content="${esc(v.metaDescription)}">
<meta property="og:image" content="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2f5d50">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='32' fill='%232f5d50'/%3E%3Cpath d='M32 50c0-14 4-22 14-28-10 0-16 6-14 16-2-10-8-16-18-16 10 6 18 14 18 28z' fill='%23f6f1e7'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Figtree:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="sprig" viewBox="0 0 64 64"><path d="M32 58C32 38 36 26 50 16c-14 2-20 10-18 24-2-14-10-22-22-24 12 8 22 20 22 42z" fill="currentColor"/></symbol>
  <symbol id="yt" viewBox="0 0 24 24"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></symbol>
</svg>

<a class="masthead slim" href="/" style="display:block">
  <img src="/banner.jpg" width="1707" height="282" alt="Floss and Flora home">
</a>

<nav>
  <div class="wrap">
    <span class="byline">Anya Johnson, RDH</span>
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/#videos">Videos</a></li>
      <li><a href="https://www.youtube.com/@FlossandFlora" target="_blank" rel="noopener">YouTube</a></li>
    </ul>
  </div>
</nav>

<main>
  <header class="ep-head">
    <div class="wrap">
      <a class="crumb" href="/#videos">← All videos</a>
      <div class="eyebrow">Video notes</div>
      <h1>${esc(v.title)}</h1>
      <p class="ep-meta">${words(v.seconds)} · Published ${longDate(v.published)}</p>
    </div>
  </header>

  <div class="wrap">
    <div class="ep-player">
      <button class="player" data-id="${v.id}" aria-label="Play: ${esc(v.title)}">
        <img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" alt="">
        ${PLAY}
        <span class="dur">${clock(v.seconds)}</span>
      </button>
    </div>
  </div>

  <div class="ep-body">
    <div class="wrap">
      <article class="prose">
        <section>
          <p class="lead"><span class="said">“${esc(v.said)}”</span> ${esc(v.intro)}</p>
        </section>

        <section>
          <h2>Key takeaways</h2>
          <ul class="takeaways">
${takeaways}
          </ul>
        </section>

        <section>
          <h2>${esc(c.title)}</h2>
          <p class="small">${esc(c.intro)}</p>
          <div class="checklist${c.selfcheck ? " selfcheck" : ""}" id="${c.selfcheck ? "selfcheck" : "routine"}">
${items}
          </div>
          <p class="check-result" aria-live="polite"${c.some ? ` data-some="${esc(c.some)}"` : ""}></p>
        </section>

        <section>
          <div class="pro">
            <h2>When to see a professional</h2>
            <p>${esc(v.pro)}</p>
          </div>
        </section>

        <section>
          <h2>The research, in plain language</h2>
          <p class="small">These are the studies Anya cites in the video. Each one links to the original paper.</p>
          <ol class="sources">
${sources}
          </ol>${extra}
        </section>
      </article>
    </div>
  </div>

  <section class="more">
    <div class="wrap">
      <div class="section-head">
        <div>
          <div class="eyebrow">Keep watching</div>
          <h2>More from Floss and Flora</h2>
        </div>
      </div>
      <div class="videos">
${others.map(card).join("\n\n")}
      </div>
    </div>
  </section>

  <section class="cta">
    <div class="wrap">
      <div class="card">
        <svg class="leaf l"><use href="#sprig"/></svg>
        <svg class="leaf r"><use href="#sprig"/></svg>
        <h2>New videos, straight from the chair.</h2>
        <p>Subscribe to Floss and Flora so you don't miss the next one.</p>
        <a class="btn btn-primary" href="https://www.youtube.com/@FlossandFlora?sub_confirmation=1" target="_blank" rel="noopener">
          <svg><use href="#yt"/></svg> Subscribe on YouTube
        </a>
      </div>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <p class="disclaimer"><strong>Medical disclaimer:</strong> Anya is a Registered Dental Hygienist, not a doctor or dentist. Content on this site and the Floss and Flora channel is for educational and informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult your physician, dentist, or other qualified healthcare provider with questions about a medical condition. In an emergency, call 911.</p>
    <p>© <span id="yr">2026</span> Floss and Flora · Anya Johnson, RDH</p>
  </div>
</footer>

<script src="/site.js"></script>
</body>
</html>
`;
}

for (const v of videos) {
  mkdirSync(`videos/${v.slug}`, { recursive: true });
  writeFileSync(`videos/${v.slug}/index.html`, page(v));
  console.log(`videos/${v.slug}/index.html`);
}

const latest = videos.map((v) => v.published).sort().at(-1);
const urls = [{ loc: `${SITE}/`, lastmod: latest }, ...videos.map((v) => ({ loc: `${SITE}/videos/${v.slug}/`, lastmod: v.published }))];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log("sitemap.xml");
