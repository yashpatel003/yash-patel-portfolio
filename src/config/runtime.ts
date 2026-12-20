import { site } from './site';

/** Build-time env override for the contact form endpoint (see site.ts). */
export const contactFormEndpoint: string = (
  import.meta.env.VITE_CONTACT_FORM_ENDPOINT || site.contactFormEndpoint || ''
).trim();
