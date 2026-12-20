import { useState, type FormEvent } from 'react';
import { site } from '../config/site';
import { contactFormEndpoint } from '../config/runtime';

type Field = 'name' | 'email' | 'message';
type Errors = Partial<Record<Field, string>>;
type Status = { kind: 'idle' | 'sending' | 'sent' | 'error' | 'composed'; text?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Record<Field, string>): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (v.message.trim().length < 10) e.message = 'Message should be at least 10 characters.';
  if (v.message.length > 4000) e.message = 'Message is too long (4000 characters max).';
  return e;
}

/**
 * Contact form. With `contactFormEndpoint` configured it POSTs JSON to that service.
 * Without one it is honest about what happens: it composes the message in the
 * visitor's own email app via mailto: — nothing is sent by this website.
 */
export function ContactForm() {
  const hasBackend = Boolean(contactFormEndpoint);
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [honey, setHoney] = useState('');

  const set = (f: Field) => (e: { target: { value: string } }) => {
    const next = { ...values, [f]: e.target.value };
    setValues(next);
    if (touched[f]) setErrors(validate(next));
  };
  const blur = (f: Field) => () => { setTouched((t) => ({ ...t, [f]: true })); setErrors(validate(values)); };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errs).length) {
      const first = (['name', 'email', 'message'] as Field[]).find((f) => errs[f]);
      if (first) document.getElementById(`cf-${first}`)?.focus();
      return;
    }
    if (honey) return; // bot trap

    if (!hasBackend) {
      const subject = `Portfolio enquiry from ${values.name.trim()}`;
      const body = `${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`;
      window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus({ kind: 'composed', text: 'Your email app should now open with this message pre-filled — press send there to deliver it.' });
      return;
    }

    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(contactFormEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus({ kind: 'sent', text: 'Message delivered. Thank you — I will reply by email.' });
      setValues({ name: '', email: '', message: '' });
      setTouched({});
    } catch {
      setStatus({ kind: 'error', text: `The message could not be sent. Please email ${site.contact.email} directly.` });
    }
  };

  const fieldProps = (f: Field) => ({
    id: `cf-${f}`,
    name: f,
    value: values[f],
    onChange: set(f),
    onBlur: blur(f),
    'aria-invalid': Boolean(touched[f] && errors[f]),
    'aria-describedby': touched[f] && errors[f] ? `cf-${f}-err` : undefined,
  });

  return (
    <form className="cform no-print" onSubmit={onSubmit} noValidate aria-labelledby="cform-title">
      <div className="cform__head">
        <p id="cform-title" className="cform__title">{hasBackend ? 'Send a message' : 'Compose a message'}</p>
        <p className="cform__note">
          {hasBackend
            ? 'Delivered directly to my inbox.'
            : 'This form drafts an email in your own mail app — nothing is sent from this website.'}
        </p>
      </div>
      <div className="cform__row">
        <div className="field">
          <label htmlFor="cf-name">Name</label>
          <input type="text" autoComplete="name" {...fieldProps('name')} />
          {touched.name && errors.name && <p id="cf-name-err" className="field__err">{errors.name}</p>}
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email</label>
          <input type="email" autoComplete="email" inputMode="email" {...fieldProps('email')} />
          {touched.email && errors.email && <p id="cf-email-err" className="field__err">{errors.email}</p>}
        </div>
      </div>
      <div className="field">
        <label htmlFor="cf-message">Message</label>
        <textarea rows={5} {...fieldProps('message')} />
        {touched.message && errors.message && <p id="cf-message-err" className="field__err">{errors.message}</p>}
      </div>
      <div className="cform__hp" aria-hidden="true">
        <label htmlFor="cf-company">Company</label>
        <input id="cf-company" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
      </div>
      <div className="cform__foot">
        <button type="submit" className="btn btn--primary" disabled={status.kind === 'sending'}>
          {status.kind === 'sending' ? 'Sending…' : hasBackend ? 'Send message' : 'Compose in email app'}
        </button>
        <p className={`cform__status cform__status--${status.kind}`} role="status" aria-live="polite">{status.text}</p>
      </div>
    </form>
  );
}
