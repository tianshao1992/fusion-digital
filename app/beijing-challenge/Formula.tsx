import { createElement, type ReactNode } from 'react';

// Compact MathML builders. A bare string becomes an operator, a number or an identifier.
// Brackets and norm bars keep their size; use fence() where they should grow with their content.
const FIXED = /^[()‖|]$/;
const OPERATORS = /^[=+−×·,;()[\]‖∑∬∂≤≥<>∈|/∞→]+$/;
const NUMBER = /^[\d.,]+$/;
function token(value: ReactNode): ReactNode {
  if (typeof value !== 'string') return value;
  if (FIXED.test(value)) return <mo stretchy="false">{value}</mo>;
  if (OPERATORS.test(value)) return <mo>{value}</mo>;
  return NUMBER.test(value) ? <mn>{value}</mn> : <mi>{value}</mi>;
}

export const row = (...items: ReactNode[]) => createElement('mrow', null, ...items.map(token));
export const sub = (base: ReactNode, index: ReactNode) => <msub>{token(base)}{token(index)}</msub>;
export const sup = (base: ReactNode, power: ReactNode) => <msup>{token(base)}{token(power)}</msup>;
export const subsup = (base: ReactNode, index: ReactNode, power: ReactNode) => <msubsup>{token(base)}{token(index)}{token(power)}</msubsup>;
export const frac = (above: ReactNode, below: ReactNode) => <mfrac>{token(above)}{token(below)}</mfrac>;
export const sqrt = (...items: ReactNode[]) => createElement('msqrt', null, ...items.map(token));
export const fence = (...items: ReactNode[]) => createElement('mrow', null, <mo>(</mo>, ...items.map(token), <mo>)</mo>);
export const sum = (from: ReactNode, to: ReactNode) => <munderover><mo>∑</mo>{token(from)}{token(to)}</munderover>;

export function Formula({ label, children }: { label: string; children: ReactNode }) {
  return <math display="block" aria-label={label}>{children}</math>;
}

// Inline symbol with an optional subscript, for running text and table cells.
export const v = (base: string, index?: string) => <var>{base}{index ? <sub>{index}</sub> : null}</var>;
