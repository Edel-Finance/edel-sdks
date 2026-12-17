import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import type { SwapQuote } from "@edel-finance/sdk";
import { renderToStaticMarkup } from "react-dom/server";
import { LUCIDE_PATHS, LucideIcon } from "../src/icons.js";
import { EdelSwapWidget } from "../src/index.js";

// Lucide's own drawings (lucide-react), as Edel Markets and swaps.edel.finance draw them.
const LUCIDE_NODES: Record<keyof typeof LUCIDE_PATHS, string[]> = {
  arrowDownUp: ["m3 16 4 4 4-4", "M7 20V4", "m21 8-4-4-4 4", "M17 4v16"],
  check: ["M20 6 9 17l-5-5"],
  chevronDown: ["m6 9 6 6 6-6"],
  chevronRight: ["m9 18 6-6-6-6"],
  fuel: [
    "M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5",
    "M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16",
    "M2 21h13",
    "M3 9h11",
  ],
  pencil: [
    "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
    "m15 5 4 4",
  ],
  search: ["m21 21-4.34-4.34", "circle 11 11 8"],
  wallet: [
    "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1",
    "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4",
  ],
  x: ["M18 6 6 18", "m6 6 12 12"],
};

/** The subpaths of a joined path, each starting at its move. */
function subpaths(d: string): string[] {
  return d.split(/(?=[Mm])/).map((part) => part.trim());
}

describe("Lucide icons", () => {
  test("every joined path holds Lucide's drawing, subpath for subpath", () => {
    for (const [name, nodes] of Object.entries(LUCIDE_NODES)) {
      const joined = subpaths(LUCIDE_PATHS[name as keyof typeof LUCIDE_PATHS]);
      expect(joined.length).toBe(nodes.length);
      nodes.forEach((node, i) => {
        if (node.startsWith("circle")) {
          const [, cx, cy, r] = node.split(" ").map(Number);
          // A full circle as two arcs from its right point.
          expect(joined[i]).toBe(
            `M${cx + r} ${cy}a${r} ${r} 0 1 1-${2 * r} 0 ${r} ${r} 0 1 1 ${2 * r} 0`,
          );
          return;
        }
        // Lucide's leading relative move is absolute at the start of a path; the same numbers follow.
        const normalise = (value: string) =>
          value.replace(/^m(-?[\d.]+)[ ,](-?[\d.]+)[ ,]?/, "M$1 $2l").replace(/\s+/g, " ");
        expect(normalise(joined[i])).toBe(normalise(node));
      });
    }
  });

  test("an icon is a 24-unit drawing stroked at 2, round caps and joins, hidden from assistive tech", () => {
    const html = renderToStaticMarkup(
      <LucideIcon name="arrowDownUp" size={20} className="x" testId="flip-icon" />,
    );
    expect(html).toContain('width="20"');
    expect(html).toContain('height="20"');
    expect(html).toContain('viewBox="0 0 24 24"');
    expect(html).toContain('stroke="currentColor"');
    expect(html).toContain('stroke-width="2"');
    expect(html).toContain('stroke-linecap="round"');
    expect(html).toContain('stroke-linejoin="round"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-lucide="arrowDownUp"');
    expect(html).toContain('data-testid="flip-icon"');
    expect(html).toContain(`d="${LUCIDE_PATHS.arrowDownUp}"`);
    expect(renderToStaticMarkup(<LucideIcon name="check" />)).toContain('width="16"');
  });

  test("the widget draws its flip, chevrons, gas and wallet icons with Lucide", () => {
    const quote: SwapQuote = {
      quoteId: "q_icons_1",
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
      toAmount: "41.80",
      rate: "0.418",
      minReceived: "41.38",
      minAmountOutAtoms: "41382000",
      maxSlippageBps: 100,
      priceImpactBps: 12,
      estimatedSeconds: 8,
      fees: {
        edelRfqFeeAmount: "0.10",
        edelRfqFeeBps: 25,
        networkFeeAmount: "0.02",
        networkFeeAsset: "CC",
        integratorFeeAmount: "0.04",
        integratorFeeBps: 10,
      },
      expiresAtEpochMs: Date.now() + 20_000,
      ttlSeconds: 20,
    };
    const html = renderToStaticMarkup(
      <EdelSwapWidget defaultFrom="CC" defaultTo="USDCx" initialQuote={quote} />,
    );
    expect(html).toContain('data-lucide="arrowDownUp"');
    expect(html).toContain('data-lucide="chevronDown"');
    expect(html).toContain('data-testid="cta-wallet-icon" data-lucide="wallet"');
    expect(html).toContain('data-testid="quote-gas-icon" data-lucide="fuel"');
  });

  test("the widget source draws no icon of its own: every stroke comes from LucideIcon", () => {
    const source = readFileSync(new URL("../src/widget.tsx", import.meta.url), "utf8");
    expect(source).not.toContain("strokeWidth");
    expect(source).not.toContain("&times;");
  });
});
