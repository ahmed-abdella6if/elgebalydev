import type { ImageMetadata } from 'astro';
const files = import.meta.glob<{ default: ImageMetadata }>('../generated/work/*.{webp,jpg}', { eager: true });
/** d = desktop, m = mobile, i = inner page */
export const shot = (img: string, view: 'd' | 'm' | 'i') => (files[`../generated/work/${img}-${view}.webp`] ?? files[`../generated/work/${img}-${view}.jpg`])?.default;
