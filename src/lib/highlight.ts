/**
 * Tiny dependency-free syntax highlighter for C and Python.
 * Produces a flat list of tokens that React renders as <span>s
 * (no innerHTML, so no escaping concerns).
 */
export type TokenType =
  | 'comment' | 'string' | 'keyword' | 'type' | 'number'
  | 'preproc' | 'func' | 'macro' | 'plain';

export interface Token { t: TokenType; v: string }

const C_KEYWORDS = new Set([
  'if', 'else', 'while', 'for', 'do', 'return', 'switch', 'case', 'break', 'continue',
  'static', 'const', 'volatile', 'struct', 'enum', 'union', 'typedef', 'sizeof', 'extern',
  'inline', 'default', 'goto', 'true', 'false', 'NULL',
]);
const C_TYPES = new Set([
  'void', 'int', 'char', 'bool', 'float', 'double', 'long', 'short', 'unsigned', 'signed',
  'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t', 'int8_t', 'int16_t', 'int32_t', 'int64_t', 'size_t',
]);
const PY_KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'import',
  'from', 'as', 'with', 'class', 'yield', 'continue', 'break', 'pass', 'None', 'True', 'False',
  'try', 'except', 'finally', 'raise', 'lambda', 'is',
]);
const PY_TYPES = new Set(['int', 'str', 'bytes', 'dict', 'list', 'bool', 'float', 'open', 'self']);

export function highlight(code: string, lang: 'c' | 'python'): Token[] {
  const out: Token[] = [];
  const push = (t: TokenType, v: string) => {
    const last = out[out.length - 1];
    if (last && last.t === t && t === 'plain') last.v += v;
    else out.push({ t, v });
  };
  const kw = lang === 'c' ? C_KEYWORDS : PY_KEYWORDS;
  const ty = lang === 'c' ? C_TYPES : PY_TYPES;
  let i = 0;
  let lineStart = true;

  while (i < code.length) {
    const ch = code[i];
    const rest = code.slice(i);

    // Comments
    if (lang === 'c' && rest.startsWith('/*')) {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? code.length : end + 2;
      push('comment', code.slice(i, stop)); i = stop; continue;
    }
    if ((lang === 'c' && rest.startsWith('//')) || (lang === 'python' && ch === '#')) {
      const end = code.indexOf('\n', i);
      const stop = end === -1 ? code.length : end;
      push('comment', code.slice(i, stop)); i = stop; continue;
    }
    // Preprocessor
    if (lang === 'c' && ch === '#' && lineStart) {
      const end = code.indexOf('\n', i);
      const stop = end === -1 ? code.length : end;
      push('preproc', code.slice(i, stop)); i = stop; continue;
    }
    // Strings (python triple-quoted, f-strings, regular)
    if (lang === 'python' && (rest.startsWith('"""') || rest.startsWith("'''"))) {
      const q = rest.slice(0, 3);
      const end = code.indexOf(q, i + 3);
      const stop = end === -1 ? code.length : end + 3;
      push('string', code.slice(i, stop)); i = stop; continue;
    }
    if (ch === '"' || ch === "'" || (lang === 'python' && (ch === 'f' || ch === 'b') && (code[i + 1] === '"' || code[i + 1] === "'"))) {
      const start = i;
      let j = ch === '"' || ch === "'" ? i : i + 1;
      const q = code[j];
      j++;
      while (j < code.length && code[j] !== q && code[j] !== '\n') {
        if (code[j] === '\\') j++;
        j++;
      }
      push('string', code.slice(start, j + 1)); i = j + 1; lineStart = false; continue;
    }
    // Numbers
    if (/[0-9]/.test(ch) && !/[A-Za-z_]/.test(code[i - 1] ?? '')) {
      const m = /^(0x[0-9a-fA-F]+|\d+(\.\d+)?)[uUlL]*/.exec(rest);
      if (m) { push('number', m[0]); i += m[0].length; lineStart = false; continue; }
    }
    // Identifiers
    if (/[A-Za-z_]/.test(ch)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest)!;
      const word = m[0];
      const next = code.slice(i + word.length).match(/^\s*\(/);
      let t: TokenType = 'plain';
      if (kw.has(word)) t = 'keyword';
      else if (ty.has(word) || /_t$/.test(word)) t = 'type';
      else if (/^[A-Z][A-Z0-9_]{2,}$/.test(word)) t = 'macro';
      else if (next) t = 'func';
      push(t, word); i += word.length; lineStart = false; continue;
    }
    if (ch === '\n') lineStart = true;
    else if (ch !== ' ' && ch !== '\t') lineStart = false;
    push('plain', ch);
    i++;
  }
  return out;
}
