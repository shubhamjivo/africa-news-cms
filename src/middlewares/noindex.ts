import type { Core } from '@strapi/strapi';

// The CMS (admin panel, API and /uploads) is never for search engines: the
// public site shows the same content and images at www.africaenergynews.com.
// Set on every response, including errors and uploaded files.
export default (_config: unknown, _ctx: { strapi: Core.Strapi }) => {
  return async (ctx: any, next: () => Promise<void>) => {
    try {
      await next();
    } finally {
      ctx.set('X-Robots-Tag', 'noindex, nofollow, noarchive, noimageindex');
    }
  };
};
