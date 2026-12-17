import { HTTPException } from 'hono/http-exception';
import { resolveGroupSite, resolveGroupSiteBySlug } from './timebank';

export async function resolveOrganizationSite(db: D1Database, request: Request, slug?: string) {
  if (!slug) return resolveGroupSite(db, request);
  const site = await resolveGroupSiteBySlug(db, slug);
  if (!site?.organization_id) throw new HTTPException(404, { message: 'Organization site not found.' });
  return site;
}
