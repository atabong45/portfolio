import type { MetadataRoute } from 'next';
import { projects } from '@/content';
import { FACET_IDS, LOCALES } from '@/content/schema';
import { facetPath, projectPath, routePath } from '@/lib/paths';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = LOCALES.flatMap((l) => [
    facetPath(l, null),
    ...FACET_IDS.map((f) => facetPath(l, f)),
    routePath(l, '/projets'),
    routePath(l, '/lecture'),
    ...projects.map((p) => projectPath(l, p.slug)),
  ]);
  return pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' }));
}
