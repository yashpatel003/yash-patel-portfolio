import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { site } from './src/config/site.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Injects SEO / social metadata into index.html from the central site config. */
function siteMeta(): Plugin {
  const [first, ...rest] = site.name.split(' ');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.title,
    description: site.intro,
    email: `mailto:${site.contact.email}`,
    url: site.siteUrl,
    address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' },
    sameAs: [site.social.github, site.social.linkedin],
    knowsAbout: ['Embedded C', 'FreeRTOS', 'Zephyr RTOS', 'Bluetooth LE Audio', 'ARM Cortex-M33', 'Firmware debugging'],
  };
  const vars: Record<string, string> = {
    SITE_NAME: site.name,
    SITE_TITLE: site.title,
    SITE_DESCRIPTION: `${site.name} — ${site.title} in ${site.location}. ${site.intro}`,
    SITE_URL: site.siteUrl.endsWith('/') ? site.siteUrl : `${site.siteUrl}/`,
    SITE_FIRST: first,
    SITE_LAST: rest.join(' '),
    SITE_LOCATION: site.location,
    SITE_EMAIL: site.contact.email,
    SITE_GITHUB: site.social.github,
    SITE_LINKEDIN: site.social.linkedin,
  };
  return {
    name: 'site-meta',
    transformIndexHtml(html) {
      let out = html.replace('%SITE_JSONLD%', JSON.stringify(jsonLd).replace(/</g, '\\u003c'));
      for (const [k, v] of Object.entries(vars)) out = out.split(`%${k}%`).join(esc(v));
      return out;
    },
  };
}

// `base: './'` produces relative asset URLs, so the same build works on
// Vercel, Netlify, or a GitHub Pages project sub-path without changes.
export default defineConfig({
  base: './',
  plugins: [react(), siteMeta()],
  build: { target: 'es2020' },
});
