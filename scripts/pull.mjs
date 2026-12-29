// بيجهز محتوى الموقع قبل كل build: من Supabase لو متوصل، وإلا من النسخة المحفوظة في المشروع.
import fs from 'node:fs/promises';
import { loadEnv } from 'vite';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const url = env.PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
const key = env.PUBLIC_SUPABASE_KEY;
const out = 'src/generated';

const get = async (path) => {
  const res = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Supabase ${res.status} on ${path.split('?')[0]}: ${await res.text()}`);
  return res.json();
};

const seed = JSON.parse(await fs.readFile('src/data/seed.json', 'utf8'));
let content = { version: null, contact: seed.contact, projects: seed.projects };
let images = null;

if (url && key) {
  // settings first: an edit made during the build then still shows as unpublished.
  const [settings] = await get('settings?select=contact,changed_at');
  const rows = await get('projects?select=*&published=eq.true&order=position');
  content.version = settings.changed_at;
  content.contact = { ...seed.contact, ...settings.contact };
  if (rows.length) {
    images = [];
    content.projects = rows.map((r) => {
      for (const v of ['d', 'm', 'i']) if (r[`img_${v}`]) images.push([r[`img_${v}`], `${r.slug}-${v}.${r[`img_${v}`].split(".").pop()}`]);
      return { slug: r.slug, img: r.slug, name: r.name, url: r.url, kind: r.kind, tint: r.tint, sector: r.sector, line: r.line, intro: r.intro, points: r.points, inner: r.inner_caption ?? undefined, featured: r.featured };
    });
  }
}

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(`${out}/work`, { recursive: true });
if (images) {
  const queue = [...images];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let job; (job = queue.shift()); ) {
      const res = await fetch(`${url}/storage/v1/object/public/work/${job[0]}`, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`Image ${job[0]}: ${res.status}`);
      const body = Buffer.from(await res.arrayBuffer());
      if (!body.length) throw new Error(`Image ${job[0]} is empty`);
      await fs.writeFile(`${out}/work/${job[1]}`, body);
    }
  }));
} else await fs.cp('src/assets/work', `${out}/work`, { recursive: true });
await fs.writeFile(`${out}/content.json`, JSON.stringify(content));
console.log(`[content] ${content.projects.length} projects from ${images ? 'Supabase' : 'the saved copy'}`);
