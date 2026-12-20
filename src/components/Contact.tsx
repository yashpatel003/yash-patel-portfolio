import { useState } from 'react';
import { site } from '../config/site';
import { copyText } from '../lib/scroll';
import { ContactForm } from './ContactForm';
import { IconArrowUpRight, IconCheck, IconCopy, IconGithub, IconLinkedin, IconMail, IconPhone } from './Icons';
import { SectionHeader } from './SectionHeader';

export function Contact() {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const onCopy = async () => {
    setCopied((await copyText(site.contact.email)) ? 'ok' : 'fail');
    window.setTimeout(() => setCopied('idle'), 2000);
  };

  const channels = [
    { label: 'LinkedIn', value: `in/${site.social.linkedinHandle}`, href: site.social.linkedin, icon: <IconLinkedin size={18} />, ext: true },
    { label: 'GitHub', value: `@${site.social.githubHandle}`, href: site.social.github, icon: <IconGithub size={18} />, ext: true },
    { label: 'Phone', value: site.contact.phoneDisplay, href: `tel:${site.contact.phoneHref}`, icon: <IconPhone size={18} />, ext: false },
  ];

  return (
    <section id="contact" className="section section--contact" aria-labelledby="contact-title">
      <div className="container">
        <SectionHeader id="contact" index="06" label="Contact · open channel" title="Let’s build reliable firmware."
          lead="Interested in embedded firmware, Bluetooth LE Audio or real-time systems work? The fastest route is email." />

        <div className="contact">
          <div className="contact__left" data-reveal>
            <div className="contact__email">
              <p className="label">Primary channel</p>
              <a className="contact__address" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <div className="contact__email-actions">
                <a className="btn btn--primary" href={`mailto:${site.contact.email}`}>
                  <IconMail size={17} /> Email me
                </a>
                <button type="button" className={`btn btn--ghost btn--copy${copied === 'ok' ? ' is-copied' : ''}`} onClick={onCopy}>
                  {copied === 'ok' ? <IconCheck size={16} /> : <IconCopy size={16} />}
                  {copied === 'ok' ? 'Copied!' : copied === 'fail' ? 'Copy failed' : 'Copy email'}
                </button>
                <span className="sr-only" role="status" aria-live="polite">{copied === 'ok' ? 'Email address copied' : ''}</span>
              </div>
            </div>

            <ul className="channels" data-stagger>
              {channels.map((c) => (
                <li key={c.label}>
                  <a className="channel" href={c.href} {...(c.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <span className="channel__icon" aria-hidden="true">{c.icon}</span>
                    <span className="channel__text">
                      <span className="channel__label">{c.label}</span>
                      <span className="channel__value">{c.value}</span>
                    </span>
                    <IconArrowUpRight size={16} className="channel__go" />
                    {c.ext && <span className="sr-only"> (opens in new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>
            <p className="contact__loc label">Based in {site.location} · IST (UTC+05:30)</p>
          </div>

          <div data-reveal>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
