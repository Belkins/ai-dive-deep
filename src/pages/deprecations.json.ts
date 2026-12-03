import type { APIRoute } from 'astro';
import { DEPRECATIONS_UPDATED, UPCOMING_CLIFFS } from '@/lib/deprecations';
import { CONTENT_LICENSE_NAME, CONTENT_LICENSE_URL } from '@/lib/license';

const SITE = 'https://dive.vladyslavpodoliako.com';

export const GET: APIRoute = async () => {
  const payload = {
    schemaVersion: '1.0.0',
    canonicalUrl: `${SITE}/deprecations.json`,
    updatedDate: DEPRECATIONS_UPDATED,
    license: CONTENT_LICENSE_NAME,
    licenseUrl: CONTENT_LICENSE_URL,
    totalCliffs: UPCOMING_CLIFFS.length,
    cliffs: UPCOMING_CLIFFS.map((cliff) => ({
      ...cliff,
      affectedUrls: cliff.affectedPages.map((p) => `${SITE}${p}`),
    })),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
