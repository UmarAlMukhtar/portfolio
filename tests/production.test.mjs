import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';

const dist = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('index.html', dist), 'utf8');
const fullName = 'Umar Al Mukhtar Ibrahimkutty';
const focusFlowPath = '/projects/focusflow/';

test('production metadata has real URLs and valid structured data', async () => {
  assert.doesNotMatch(html, /%VITE_[A-Z_]+%/);
  assert.ok(html.match(/<title>([^<]+)<\/title>/)?.[1].includes(fullName));
  for (const field of ['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description']) {
    const meta = [...html.matchAll(/<meta\b[^>]*>/g)]
      .find(([tag]) => tag.includes(`name="${field}"`) || tag.includes(`property="${field}"`));
    assert.ok(meta?.[0].match(/content="([^"]+)"/)?.[1].includes(fullName), field);
  }
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
  assert.equal(new URL(canonical).protocol, 'https:');
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    assert.equal(JSON.parse(match[1]).url, canonical);
  }
  const socialImage = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
  assert.equal(socialImage.origin, new URL(canonical).origin);
  const image = await readFile(new URL(`.${socialImage.pathname}`, dist));
  assert.equal(image.subarray(1, 4).toString(), 'PNG', 'Social preview must be a raster PNG');
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
});

test('entry assets, project images, and resume are present', async () => {
  const entryAssets = [...html.matchAll(/(?:src|href)="(\/[^"#]+)"/g)]
    .map((match) => match[1]).filter((path) => !path.startsWith('//'));
  for (const path of [...entryAssets, '/images/project1.png', '/images/project2.png', '/images/project3.png', '/resume.pdf']) {
    assert.ok((await stat(new URL(`.${path}`, dist))).size > 0, path);
  }
  const resume = await readFile(new URL('resume.pdf', dist));
  assert.equal(resume.subarray(0, 5).toString(), '%PDF-');
});

test('the homepage declares a square favicon with raster and touch fallbacks', async () => {
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => tag);
  const readIcon = async (rel, extension) => {
    const link = links.find((tag) => tag.includes(`rel="${rel}"`)
      && tag.match(/href="\/[^"]+"/)?.[0].endsWith(`.${extension}"`));
    assert.ok(link, `Missing ${rel} ${extension}`);
    return { link, bytes: await readFile(new URL(`.${link.match(/href="([^"]+)"/)[1]}`, dist)) };
  };

  const svg = (await readIcon('icon', 'svg')).bytes.toString();
  const viewBox = svg.match(/<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1];
  assert.ok(viewBox && /<\/svg>\s*$/.test(svg));
  const [, , width, height] = viewBox.trim().split(/\s+/).map(Number);
  assert.ok(width > 0 && width === height, 'SVG favicon must use a square viewBox');

  for (const [rel, size] of [['icon', 96], ['apple-touch-icon', 180]]) {
    const { link, bytes } = await readIcon(rel, 'png');
    assert.ok(link.includes(`sizes="${size}x${size}"`) || rel === 'apple-touch-icon');
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), size);
    assert.equal(bytes.readUInt32BE(20), size);
  }

  const ico = (await readIcon('icon', 'ico')).bytes;
  assert.equal(ico.readUInt32LE(0), 0x00010000, 'ICO directory header');
  const dimensions = Array.from({ length: ico.readUInt16LE(4) }, (_, i) =>
    [ico.readUInt8(6 + 16 * i), ico.readUInt8(7 + 16 * i)]);
  for (const size of [16, 32, 48]) {
    assert.ok(dimensions.some(([w, h]) => w === size && h === size), `Missing ${size}px ICO frame`);
  }
});

test('compressed application stays within the lightweight payload budget', async () => {
  const files = await readdir(new URL('assets/', dist));
  const size = async (extension) => {
    const payloads = await Promise.all(files.filter((file) => file.endsWith(extension))
      .map(async (file) => gzipSync(await readFile(new URL(`assets/${file}`, dist))).length));
    assert.ok(payloads.length > 0);
    return payloads.reduce((total, bytes) => total + bytes, 0);
  };
  assert.ok(await size('.js') < 150 * 1024, 'JavaScript exceeds 150 KiB gzip');
  assert.ok(await size('.css') < 10 * 1024, 'CSS exceeds 10 KiB gzip');
});

test('initial HTML contains the complete portfolio without requiring JavaScript or scrolling', () => {
  const body = html.match(/<body>([\s\S]*)<\/body>/)[1];
  const main = body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main?.replace(/<[^>]+>/g, '').includes(fullName), 'Full name belongs in the rendered main content');
  assert.match(body, /data-prerendered/);
  for (const text of ['FocusFlow', 'MatchUndo', 'OneSoft', 'Mulearn', 'mailto:umar1868807@gmail.com']) {
    assert.ok(body.includes(text), `${text} is missing from the initial response`);
  }
  for (const id of ['home', 'about', 'work', 'experience', 'contact']) {
    assert.ok(body.includes(`id="${id}"`), id);
  }
  assert.equal((body.match(/<h1\b/g) || []).length, 1);
  assert.doesNotMatch(body, /\binert(?:=|\s|>)/);
  assert.doesNotMatch(body, /intro-loader|<!--portfolio-content-->/);
  assert.ok(body.includes('data-build-state="ready"'));
  assert.match(html, /\.js #root\[data-prerendered\]/, 'Hide static markup before the animated app starts');
});

test('Cloudflare email obfuscation is disabled for all prerendered mailto links', () => {
  const markers = [...html.matchAll(/<!--\/?email_off-->/g)];
  assert.deepEqual(markers.map(([marker]) => marker), ['<!--email_off-->', '<!--/email_off-->']);
  const [start, end] = markers;
  const links = [...html.matchAll(/<a\b[^>]*\shref="mailto:[^"]+"[^>]*>/gi)];
  assert.ok(links.length > 0, 'Expected prerendered contact links');
  for (const link of links) {
    assert.ok(link.index >= start.index + start[0].length && link.index + link[0].length <= end.index,
      'Prerendered mailto links must be inside the Cloudflare opt-out region');
  }
});

test('crawler discovery uses canonical pages and real modification dates', async () => {
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  const caseStudyUrl = new URL(focusFlowPath, canonical).href;
  const pageEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
    location: entry.match(/<loc>(.*?)<\/loc>/)?.[1],
    modified: entry.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1],
  }));
  assert.deepEqual(pageEntries.map(({ location }) => location), [canonical, caseStudyUrl]);
  for (const { modified } of pageEntries) {
    assert.ok(modified, 'Each canonical page must declare when its content changed');
    assert.equal(new Date(modified).toISOString().slice(0, 10), modified);
  }
  const profileModified = html.match(/"dateModified": "([^"]+)"/)?.[1];
  assert.match(profileModified, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/);
  assert.ok(Number.isFinite(Date.parse(profileModified)));
  assert.equal(profileModified.slice(0, 10), pageEntries[0].modified);
  assert.doesNotMatch(sitemap, /<priority>|<changefreq>|<loc>[^<]*#/);
  for (const match of sitemap.matchAll(/<image:loc>(.*?)<\/image:loc>/g)) {
    const image = new URL(match[1]);
    assert.equal(image.origin, new URL(canonical).origin);
    assert.ok((await stat(new URL(`.${image.pathname}`, dist))).size > 0);
  }
  const robots = await readFile(new URL('robots.txt', dist), 'utf8');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /^Allow: \/$/m);
  assert.ok(robots.includes(`Sitemap: ${canonical}sitemap.xml`));
  assert.doesNotMatch(robots, /^Disallow: \/(?:\s|$|assets)/m);
});

test('the FocusFlow case study is linked and readable in the static build', async () => {
  const caseStudy = await readFile(new URL(`.${focusFlowPath}index.html`, dist), 'utf8');
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
  const studyCanonical = caseStudy.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];
  assert.equal(studyCanonical, new URL(focusFlowPath, canonical).href);
  assert.ok(html.includes(`href="${focusFlowPath}"`));
  assert.doesNotMatch(caseStudy, /%VITE_[A-Z_]+%/);
  const scripts = [...caseStudy.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (const [, attributes] of scripts) {
    assert.match(attributes, /\btype="application\/ld\+json"/i, 'The case study must not require executable scripts');
    assert.doesNotMatch(attributes, /\bsrc=/i);
  }
  const articleData = scripts.map(([, , data]) => JSON.parse(data))
    .find((data) => data['@type'] === 'Article');
  assert.equal(articleData?.mainEntityOfPage, studyCanonical);
  assert.equal(articleData.author.name, fullName);
  assert.equal(articleData.author.url, canonical);
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  const sitemapEntry = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .find(([, entry]) => entry.includes(`<loc>${studyCanonical}</loc>`))?.[1];
  assert.equal(articleData.dateModified, sitemapEntry?.match(/<lastmod>(.*?)<\/lastmod>/)?.[1]);
  assert.match(caseStudy, /<title>[^<]*FocusFlow[^<]*<\/title>/);
  assert.match(caseStudy, /<meta\b[^>]*name="description"[^>]*content="[^"]+"/);
  const article = caseStudy.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
  assert.ok(article?.includes(fullName), 'The case study must visibly credit its author');
  assert.ok(article?.includes('FFmpeg'), 'The case study must include project content in the initial HTML');
  assert.match(caseStudy, /<a\b[^>]*href="\/#work"/);
});

test('profile structured data links the page, website, and visible social identity', () => {
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
  const person = data.find((item) => item['@type'] === 'Person');
  const website = data.find((item) => item['@type'] === 'WebSite');
  const profile = data.find((item) => item['@type'] === 'ProfilePage');
  assert.ok(profile);
  assert.equal(person.name, fullName);
  assert.equal(person.affiliation['@type'], 'CollegeOrUniversity');
  assert.equal(person.affiliation.alternateName, 'LBSCEK');
  const about = html.match(/<section\b[^>]*id="about"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(about?.includes(person.name));
  assert.ok(about?.includes(person.affiliation.name));
  assert.ok(about?.includes(person.affiliation.alternateName));
  assert.ok([person.alternateName].flat().includes('Umar Al Mukhtar'));
  assert.equal(profile.mainEntity['@id'], person['@id']);
  assert.equal(profile.isPartOf['@id'], website['@id']);
  for (const url of person.sameAs) assert.ok(html.includes(`href="${url}"`), url);
  for (const field of ['og:image:width', 'og:image:height', 'og:image:type', 'og:locale']) {
    assert.ok(html.includes(`property="${field}"`), field);
  }
  assert.match(html, /name="twitter:image:alt"/);
});

test('the résumé PDF is excluded from search without blocking its crawl', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const noIndexRules = config.headers.filter(({ headers }) => headers.some(({ key, value }) =>
    key.toLowerCase() === 'x-robots-tag' && /\bnoindex\b/i.test(value)));
  assert.deepEqual(noIndexRules.map(({ source }) => source), ['/resume.pdf']);
  const robots = await readFile(new URL('robots.txt', dist), 'utf8');
  assert.doesNotMatch(robots, /^\s*Disallow:\s*(?:\/resume|\/\*)/im);
});

test('the old production hostname redirects permanently without redirecting previews or the canonical host', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const redirect = config.redirects.find((item) => item.source === '/:path*');
  assert.equal(redirect.permanent, true);
  assert.equal(redirect.destination, 'https://umaralmukhtar.dev/:path*');
  assert.deepEqual(redirect.has, [{ type: 'host', value: 'umaralmukhtar.vercel.app' }]);
  const homepage = config.redirects.find((item) => item.source === '/');
  assert.equal(homepage?.destination, 'https://umaralmukhtar.dev/');
  assert.equal(homepage.permanent, true);
  assert.deepEqual(homepage.has, redirect.has);

  const caseStudyIndex = config.redirects.findIndex(({ source }) => source === focusFlowPath);
  assert.ok(caseStudyIndex >= 0 && caseStudyIndex < config.redirects.indexOf(redirect));
  const caseStudy = config.redirects[caseStudyIndex];
  assert.equal(caseStudy.destination, new URL(focusFlowPath, homepage.destination).href);
  assert.equal(caseStudy.permanent, true);
  assert.deepEqual(caseStudy.has, redirect.has);
});
