import { Fragment, type ReactNode } from 'react';

/**
 * Keeps hyphenated words like "M-Pesa" on one line without changing the text,
 * so search, copy and screen readers still see a normal hyphen.
 */
export function noBreakHyphen(text: string): ReactNode {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    /\S+-\S+/.test(part) ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}
