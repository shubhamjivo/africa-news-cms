/**
 * Creates the Privacy Policy and Terms of Use Pages from the text the website
 * used to hard-code (scripts/content/*.html), so editors take over from there.
 *
 * Safe to re-run: a page that already has a Document section is left alone,
 * so edits made in the CMS are never overwritten.
 *
 *   npm run seed:legal
 */
import fs from 'node:fs';
import path from 'node:path';
import { compileStrapi, createStrapi } from '@strapi/strapi';

const PAGES = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    intro:
      'What personal data we collect when you read Africa Energy News, subscribe to our newsletters or write to us, how we use and share it, and the rights and choices available to you.',
  },
  {
    slug: 'terms-of-use',
    title: 'Terms of Use',
    intro:
      'The terms that govern your access to and use of Africa Energy News, its content, the Africa Energy Brief and our other newsletters and services.',
  },
];

const LAST_UPDATED = '2026-11-01';

(async () => {
  const strapi = await createStrapi(await compileStrapi()).load();
  try {
    for (const page of PAGES) {
      const section = {
        __component: 'sections.document',
        slug: 'document',
        intro: page.intro,
        last_updated: LAST_UPDATED,
        body: fs.readFileSync(path.join(__dirname, 'content', `${page.slug}.html`), 'utf8'),
      };
      const existing = await strapi.documents('api::page.page').findFirst({
        filters: { slug: page.slug },
        status: 'draft',
        populate: ['sections'],
      } as any);
      const sections = ((existing as { sections?: unknown[] } | null)?.sections ?? []) as { __component: string }[];

      if (sections.some((s) => s.__component === 'sections.document')) {
        console.log(`${page.slug}: already has its text, left alone`);
      } else if (existing) {
        await strapi.documents('api::page.page').update({
          documentId: existing.documentId,
          data: { sections: [...sections, section] },
          status: 'published',
        } as any);
        console.log(`${page.slug}: text added to the existing page`);
      } else {
        await strapi.documents('api::page.page').create({
          data: { slug: page.slug, title: page.title, sections: [section] },
          status: 'published',
        } as any);
        console.log(`${page.slug}: page created`);
      }
    }
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await strapi.destroy();
    process.exit();
  }
})();
