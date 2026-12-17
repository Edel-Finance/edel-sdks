import type { CSSProperties } from "react";

/**
 * Lucide's drawings (lucide-react, the icon set of Edel Markets and swaps.edel.finance), each
 * joined into one path. They are drawn inline so the widget carries no icon dependency and stays
 * CSS-isolated. Every icon is a 24-unit drawing stroked at 2, as Lucide draws it.
 */
export const LUCIDE_PATHS = {
  arrowDownUp: "M3 16l4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16",
  check: "M20 6 9 17l-5-5",
  chevronDown: "m6 9 6 6 6-6",
  chevronRight: "m9 18 6-6-6-6",
  fuel: "M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16M2 21h13M3 9h11",
  pencil:
    "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4",
  search: "m21 21-4.34-4.34M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  wallet:
    "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4",
  x: "M18 6 6 18M6 6l12 12",
} as const;

export type LucideIconName = keyof typeof LUCIDE_PATHS;

export interface LucideIconProps {
  name: LucideIconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

export function LucideIcon({ name, size = 16, className, style, testId }: LucideIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      data-testid={testId}
      data-lucide={name}
      aria-hidden="true"
      focusable="false"
    >
      <path d={LUCIDE_PATHS[name]} />
    </svg>
  );
}
