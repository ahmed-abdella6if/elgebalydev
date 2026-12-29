import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const site =
  env.SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'http://localhost:4321';
if (site.includes('localhost')) console.warn('\n[seo] SITE_URL is not set: canonical links and the sitemap point to localhost.\n');

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/admin/'), i18n: { defaultLocale: 'ar', locales: { ar: 'ar', en: 'en' } } }),
  ],
});
