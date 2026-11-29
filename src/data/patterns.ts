// Patterns oficiais (manual, pág. 6) como data URI coloridos, para usar como tile em CSS.
import p1 from '../assets/brand/pattern-1.svg?raw';
import p2 from '../assets/brand/pattern-2.svg?raw';

const uri = (svg: string, color: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(svg.replace('currentColor', color))}")`;

export const PATTERN_VARS = [
  `--pattern-1-light:${uri(p1, '#ffffff')}`,
  `--pattern-1-dark:${uri(p1, '#234f53')}`,
  `--pattern-1-brown:${uri(p1, '#af794d')}`,
  `--pattern-2-light:${uri(p2, '#ffffff')}`,
  `--pattern-2-dark:${uri(p2, '#234f53')}`,
  `--pattern-2-teal:${uri(p2, '#68abb0')}`,
].join(';');
