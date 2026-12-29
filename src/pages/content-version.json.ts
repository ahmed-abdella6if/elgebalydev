import type { APIRoute } from 'astro';
import content from '../generated/content.json';
/** The dashboard compares this with the database to know whether the live site is up to date. */
export const GET: APIRoute = () => Response.json({ version: content.version });
