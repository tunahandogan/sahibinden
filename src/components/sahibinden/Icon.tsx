import type { CSSProperties } from "react";

/**
 * Glyph maps for the real sahibinden web fonts, self-hosted at /fonts/.
 * - `sui-icon-base` (marka ikonları) → `.sui-i`
 * - `efes-icon` (lock / minus / plus) → `.efes-i`
 * Codepoints read directly from the live CSS.
 */
const SUI_GLYPHS = {
  credit_card_check_solid: 0xeaa9,
  credit_card_check_line: 0xeaa8,
  chevron_right: 0xea84,
  shipping_line: 0xebc5,
  param_guvende_line: 0xeb75,
  package_line: 0xeb72,
  arrow_up: 0xea1d,
  arrow_down: 0xea1a,
  arrow_left: 0xea1b,
} as const;

const EFES_GLYPHS = {
  lock: 0xea7d,
  minus: 0xea84,
  plus: 0xea9e,
} as const;

export type IconName = keyof typeof SUI_GLYPHS | keyof typeof EFES_GLYPHS;

export function Icon({
  name,
  size,
  className = "",
  style,
}: {
  name: IconName;
  size?: number | string;
  className?: string;
  style?: CSSProperties;
}) {
  const isEfes = name in EFES_GLYPHS;
  const code = isEfes
    ? EFES_GLYPHS[name as keyof typeof EFES_GLYPHS]
    : SUI_GLYPHS[name as keyof typeof SUI_GLYPHS];
  return (
    <span
      className={`${isEfes ? "efes-i" : "sui-i"} ${className}`}
      style={{ fontSize: size, ...style }}
      aria-hidden="true"
    >
      {String.fromCodePoint(code)}
    </span>
  );
}
