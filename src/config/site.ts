/**
 * Central site configuration.
 *
 * Every piece of personal information, every external link and every
 * configurable URL lives here. Components import from this file only —
 * nothing personal is hard-coded anywhere else.
 */
export const site = {
  name: 'Yashkumar Patel',
  shortName: 'Yash Patel',
  initials: 'YP',
  title: 'Embedded Software & Firmware Engineer',
  location: 'Ahmedabad, Gujarat, India',
  /** One-line headline: hero lead, SEO description, résumé summary. */
  intro:
    'Embedded Software Engineer building deterministic, production-grade firmware — from bare-metal Cortex-M33 bring-up and RTOS architecture to Bluetooth LE Audio.',

  /** Hero "about me" paragraph — what I do day to day. */
  about:
    'I specialize in low-level Embedded C on FreeRTOS and Zephyr, high-reliability peripheral drivers (CAN-FD, SPI, UART, DMA), and end-to-end Bluetooth LE / LE Audio stacks. I pair deep root-cause debugging (GDB, logic analyzers, wireless air traces) with Python/Pytest test automation so every fix stays verified in CI.',

  contact: {
    email: 'yashjpatel2003@gmail.com',
    phoneDisplay: '+91-6353838153',
    phoneHref: '+916353838153',
  },

  social: {
    github: 'https://github.com/yashpatel003',
    githubHandle: 'yashpatel003',
    linkedin: 'https://linkedin.com/in/yash-patel-0b8753205',
    linkedinHandle: 'yash-patel-0b8753205',
  },

  /** Path (relative to the site root) or absolute URL of the résumé PDF. */
  resumeUrl: 'resume.pdf',
  resumeFileName: 'Yashkumar-Patel-Resume.pdf',

  /**
   * Source-code links for each project, keyed by project id (see src/data/content.ts).
   * Leave a value empty ('') and its "View source" button is simply not shown.
   * Paste the GitHub URL here once the repository is public.
   */
  projectRepos: {
    'robotics-brain': '',
    'canfd-driver': '',
    'le-audio-tester': '',
  } as Record<string, string>,

  /** Published technical article. Replace with another URL if it moves. */
  articleUrl:
    'https://www.einfochips.com/blog/revolutionizing-le-audio-testing-affordable-automation-with-nrf5340-audio-dk/',

  /**
   * Optional contact-form backend. Any endpoint that accepts a JSON POST of
   * { name, email, message } and answers 2xx works (e.g. a Formspree form URL
   * such as "https://formspree.io/f/xxxxxxx").
   *
   * Leave empty and the form honestly falls back to composing the message in
   * the visitor's own email app (mailto:) — nothing is "sent" by this site.
   * Can also be supplied at build time via VITE_CONTACT_FORM_ENDPOINT.
   */
  contactFormEndpoint: '',

  /** Canonical public URL — used for SEO/social metadata at build time. */
  siteUrl: 'https://yashpatel003.github.io/portfolio/',
} as const;

export type Site = typeof site;
