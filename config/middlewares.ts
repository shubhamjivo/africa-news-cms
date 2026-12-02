import type { Core } from '@strapi/strapi';

const config: Core.Config.Middlewares = [
  // First, so its header also lands on error responses.
  'global::noindex',
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  'strapi::cors',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

export default config;
