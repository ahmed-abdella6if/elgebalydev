import content from '../generated/content.json';
import type { Lang, T } from './site';

export type Kind = 'store' | 'business' | 'landing' | 'platform';
export interface Project {
  slug: string; img: string; name: string; url: string; kind: Kind; tint: string;
  sector: T; line: T; intro: T; points: { t: T; d: T }[]; inner?: T; featured?: boolean;
}

export const KINDS: Record<Kind, T> = {
  store: { ar: 'متجر إلكتروني', en: 'Online store' },
  business: { ar: 'ويب سايت شركة', en: 'Business website' },
  landing: { ar: 'Landing page', en: 'Landing page' },
  platform: { ar: 'منصة', en: 'Platform' },
};

export const PROJECTS = content.projects as Project[];

const hasEnglish = (p: Project) => [p.sector, p.line, p.intro, ...p.points.flatMap((x) => [x.t, x.d])].every((x) => x.en?.trim());
/** A project without a full English text only appears on the Arabic site. */
export const inLang = (p: Project, lang: Lang) => lang === 'ar' || hasEnglish(p);
export const projectsFor = (lang: Lang) => PROJECTS.filter((p) => inLang(p, lang));
