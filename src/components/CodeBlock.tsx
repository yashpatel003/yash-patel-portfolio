import { useMemo, useState } from 'react';
import type { CodeSnippet } from '../data/content';
import { highlight } from '../lib/highlight';
import { copyText } from '../lib/scroll';
import { IconCheck, IconCopy } from './Icons';

/** Syntax-highlighted code with line numbers and a copy button. */
export function CodeBlock({ snippet }: { snippet: CodeSnippet }) {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const lines = useMemo(() => {
    const tokens = highlight(snippet.code, snippet.lang);
    // Split tokens into lines so we can render line numbers
    const out: { t: string; v: string }[][] = [[]];
    for (const tok of tokens) {
      const parts = tok.v.split('\n');
      parts.forEach((part, i) => {
        if (i > 0) out.push([]);
        if (part) out[out.length - 1].push({ t: tok.t, v: part });
      });
    }
    return out;
  }, [snippet]);

  const onCopy = async () => {
    const ok = await copyText(snippet.code);
    setCopied(ok ? 'ok' : 'fail');
    window.setTimeout(() => setCopied('idle'), 1800);
  };

  return (
    <figure className="code">
      <figcaption className="code__bar">
        <span className="code__dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="code__file">{snippet.file}</span>
        <span className="code__lang">{snippet.lang === 'c' ? 'C' : 'Python'}</span>
        <button type="button" className={`code__copy${copied === 'ok' ? ' is-copied' : ''}`} onClick={onCopy} aria-label={`Copy ${snippet.file} to clipboard`}>
          {copied === 'ok' ? <IconCheck size={14} /> : <IconCopy size={14} />}
          <span>{copied === 'ok' ? 'Copied!' : copied === 'fail' ? 'Copy failed' : 'Copy'}</span>
        </button>
      </figcaption>
      <pre className="code__pre" tabIndex={0} aria-label={`${snippet.title} — code listing`}>
        <code>
          {lines.map((line, i) => (
            <span className="code__line" key={i}>
              <span className="code__ln" aria-hidden="true">{i + 1}</span>
              <span className="code__src">
                {line.length ? line.map((tok, j) => tok.t === 'plain'
                  ? tok.v
                  : <span key={j} className={`tk-${tok.t}`}>{tok.v}</span>) : '​'}
              </span>
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      <span className="sr-only" role="status" aria-live="polite">{copied === 'ok' ? 'Code copied to clipboard' : ''}</span>
    </figure>
  );
}
