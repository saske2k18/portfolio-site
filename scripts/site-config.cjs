const DEFAULT_SITE_ORIGIN = 'https://shcherbinin.vercel.app';

function normalizeOrigin(value = process.env.SITE_ORIGIN || DEFAULT_SITE_ORIGIN) {
  const origin = String(value).trim().replace(/\/+$/u, '');
  const url = new URL(origin);
  if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
    throw new Error(`SITE_ORIGIN must use HTTPS: ${origin}`);
  }
  return url.origin;
}

module.exports = { DEFAULT_SITE_ORIGIN, normalizeOrigin };
