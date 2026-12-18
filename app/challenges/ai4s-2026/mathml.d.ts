import type { HTMLAttributes } from 'react';

// React renders MathML natively, but the installed JSX types only include HTML and SVG.
type MathTag = 'mi' | 'mn' | 'mrow' | 'mfrac' | 'msub' | 'msup' | 'msubsup' | 'msqrt' | 'munderover';
type MathElements = Record<MathTag, HTMLAttributes<MathMLElement>>;
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends MathElements {
      math: HTMLAttributes<MathMLElement> & { display?: 'block' | 'inline' };
      mo: HTMLAttributes<MathMLElement> & { stretchy?: 'true' | 'false'; form?: 'prefix' | 'postfix' };
    }
  }
}
