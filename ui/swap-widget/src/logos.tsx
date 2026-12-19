import { useId, useState } from "react";

export const KNOWN_TOKEN_LOGO_SYMBOLS = [
  "USDCx",
  "CC",
  "EDELx",
  "NVDAe",
  "SPYe",
  "QQQe",
  "SPCXe",
  "ANTe",
  "TTWOe",
  "ETH",
  "BTC",
] as const;

export type KnownTokenLogoSymbol = (typeof KNOWN_TOKEN_LOGO_SYMBOLS)[number];

/** Human-readable display names for Edel Markets Spot & Canton assets. */
export const KNOWN_ASSET_NAMES: Readonly<Record<string, string>> = {
  USDCx: "USD Coin (Canton)",
  CC: "Canton Coin",
  EDELx: "Edel Token",
  NVDAe: "NVIDIA Token",
  SPYe: "S&P 500 Token",
  QQQe: "Nasdaq 100 Token",
  SPCXe: "SpaceX Token",
  ANTe: "Anthropic Token",
  TTWOe: "Take-Two Token",
  ETH: "Ethereum",
  BTC: "Bitcoin",
};

/**
 * Verified Vercel Blob fallback logo URLs for tokens not hosted on assets.edel.finance.
 * Used when no explicit logoUrl is provided or when the primary remote logo fails to load.
 */
export const VERCEL_BLOB_LOGO_FALLBACK_URLS: Readonly<Record<string, string>> = {
  CC: "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/CC/6fd7361736ae91fb020514aaf13f8f54bbbcc1e6af6c07a4ec6f1dc66a2f01ac.png",
  EDELx:
    "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/EDELx/c154c3058c198a47412a96499125f7e9d0739abfef1745c8a9f534db7372d831.png",
};

/**
 * Canonical MainNet Spot market logo URLs served by https://mainnet.edel-api.xyz/v2/markets.
 * Used as fallback hydration and in Storybook fixtures so every preview matches MainNet/TestNet 1:1.
 */
export const MAINNET_SPOT_LOGO_URLS: Readonly<Record<string, string>> = {
  ANTe: "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/ANTe/8bc9ce9480dbfc3d28dec69c678bd2ad82f00b1b7d64fc51d1b452f343a5fab2.png",
  CC: VERCEL_BLOB_LOGO_FALLBACK_URLS.CC,
  EDELx: VERCEL_BLOB_LOGO_FALLBACK_URLS.EDELx,
  NVDAe:
    "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/NVDAe/1bd2b458c46bc021a4de27ca5270c0cf8d03774c4965d6d9053a19451caa5b30.png",
  QQQe: "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/QQQe/3ac2253d6335e49d502e2c3d4436175f6a744f3ba64f9b8e9835188da3a9f40f.png",
  SPCXe:
    "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/SPCXe/a25ac7435b310daab040d0e5db228b1e64b6a3a45486eb76b7454cc41442c50e.png",
  SPYe: "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/SPYe/9b28e1b8f8f331b3fc55cf603d5fdaa5208543f1c5688a7faba5e5dcf5cf486b.png",
  TTWOe:
    "https://bhdrneuruse570eo.public.blob.vercel-storage.com/market-logos/TTWOe/6d301d44dec5bd30c85ec2d93a76cbc24288e002a6a7ff4373796c22036b2d46.png",
};

/**
 * Resolve the display name for a token symbol.
 */
export function getTokenDisplayName(symbol: string, fallbackName?: string): string {
  if (fallbackName?.trim()) return fallbackName.trim();
  return KNOWN_ASSET_NAMES[symbol] ?? `${symbol} (Canton)`;
}

/**
 * Derive a crisp 2-3 character uppercase monogram for fallback token badges.
 * Strips trailing lowercase wrapper suffixes (e.g. `e` or `x`) just like Edel Markets.
 */
export function getTokenMonogram(symbol: string): string {
  const cleaned = symbol.trim();
  if (!cleaned) return "?";
  const base = cleaned.replace(/[a-z]+$/u, "") || cleaned;
  return base.slice(0, 3).toUpperCase();
}

export interface EdelBrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Official Edel botanical brand mark (self-contained inline SVG, Shadow DOM safe).
 */
export function EdelBrandMark({ size = 22, className }: EdelBrandMarkProps) {
  return (
    <svg
      width={size}
      height={Math.round((size * 69) / 78)}
      viewBox="0 0 78 69"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
      data-edel-brand-mark="true"
    >
      <path
        d="M21.1645 7.51419C21.9479 8.67468 22.9488 9.80616 24.1093 10.8796C25.2843 11.9386 26.6334 12.925 28.1275 13.7954L38.9201 20.091C38.9926 20.1345 39.0796 20.1781 39.1522 20.2216C39.2247 20.2651 39.3117 20.2941 39.3843 20.3231C39.4568 20.3521 39.5438 20.3811 39.6164 20.3957C39.6889 20.4102 39.7759 20.4392 39.8485 20.4537C40.2546 20.5262 40.6318 20.4972 40.9509 20.3811C41.2701 20.2651 41.5312 20.062 41.7052 19.8154C41.8793 19.5688 41.9664 19.2642 41.9373 18.945C41.9083 18.6259 41.7633 18.2632 41.4876 17.9151L34.8438 9.51604C34.075 8.54413 33.1901 7.63024 32.2182 6.78888C31.2463 5.94753 30.1874 5.1787 29.0414 4.4679C27.8954 3.7716 26.6624 3.13333 25.3713 2.5821C24.0658 2.03087 22.6732 1.55216 21.2371 1.175C21.063 1.13148 20.8889 1.08797 20.7003 1.04445C20.5263 1.00093 20.3377 0.95741 20.1636 0.913892C19.9895 0.870373 19.801 0.826855 19.6269 0.797842C19.4383 0.754324 19.2642 0.725312 19.0756 0.681793C18.9741 1.76975 19.1047 2.88673 19.4528 4.03271C19.801 5.19321 20.3812 6.38271 21.15 7.5287"
        fill="currentColor"
      />
      <path
        d="M52.0916 22.4555C52.3962 22.6731 52.7298 22.8327 53.0925 22.9052C53.1505 22.9052 53.223 22.9197 53.2811 22.9342C53.3391 22.9342 53.4116 22.9342 53.4696 22.9342C53.5277 22.9342 53.6002 22.9342 53.6582 22.9197C53.7163 22.9052 53.7888 22.9052 53.8468 22.8762L61.6076 20.8018C62.565 20.5407 63.3773 20.1635 64.0591 19.6558C64.7264 19.1626 65.2631 18.5824 65.6548 17.9006C66.0465 17.2478 66.2931 16.508 66.4091 15.7102C66.5252 14.9268 66.5107 14.0855 66.3656 13.2151C66.2496 13.1716 66.148 13.1426 66.032 13.0991C65.9159 13.0555 65.8144 13.0265 65.6983 12.983C65.5823 12.954 65.4807 12.9105 65.3647 12.8815C65.2486 12.8524 65.1471 12.8234 65.0311 12.7944C64.1462 12.5623 63.2903 12.4173 62.4635 12.3737C61.6221 12.3302 60.8243 12.3737 60.0699 12.5043C59.3011 12.6494 58.5903 12.896 57.923 13.2296C57.2558 13.5778 56.6465 14.042 56.1388 14.6077L51.3082 19.8734C51.0906 20.1055 51.0036 20.3956 51.0036 20.7003C51.0036 21.0049 51.1197 21.324 51.3082 21.6287C51.4968 21.9333 51.7579 22.2089 52.048 22.4265"
        fill="currentColor"
      />
      <path
        d="M71.6314 30.4194C70.5144 29.6651 69.354 29.0413 68.179 28.5481C67.004 28.0549 65.7999 27.6922 64.6104 27.5037C64.6104 27.5037 64.5814 27.5037 64.5669 27.5037H64.5379C64.5379 27.5037 64.5089 27.5037 64.4944 27.5037H64.4654L54.9493 25.995C54.4561 25.9225 54.079 26.0095 53.8034 26.2271C53.5277 26.4447 53.3537 26.7638 53.3102 27.141C53.2666 27.5182 53.3392 27.9388 53.5568 28.3595C53.7743 28.7657 54.108 29.1574 54.6012 29.462L64.5524 35.5546C65.1617 35.9317 65.7564 36.2509 66.3657 36.5555C66.9604 36.8456 67.5697 37.1067 68.1645 37.3098C68.7592 37.5274 69.3395 37.7015 69.9052 37.832C70.4709 37.9626 71.0367 38.0641 71.5734 38.1222C72.2262 38.1947 72.8499 38.2092 73.4592 38.1657C74.054 38.1222 74.6197 38.0351 75.1564 37.8756C75.6931 37.7305 76.1863 37.5274 76.6505 37.2808C77.1147 37.0342 77.5209 36.7441 77.9126 36.3959C76.9552 35.1774 75.9397 34.0604 74.8808 33.0595C73.8364 32.0731 72.7339 31.2027 71.6169 30.4484"
        fill="currentColor"
      />
      <path
        d="M38.891 27.0975C39.4422 26.9379 39.8049 26.6188 40.008 26.2416C40.2111 25.8645 40.2401 25.4293 40.1385 24.9941C40.037 24.5589 39.7904 24.1382 39.4277 23.8046C39.0651 23.471 38.5864 23.2098 37.9916 23.0938L24.791 20.7293C24.791 20.7293 24.7475 20.7293 24.7185 20.7293C24.6895 20.7293 24.675 20.7293 24.646 20.7293C24.6169 20.7293 24.6024 20.7293 24.5734 20.7293C24.5444 20.7293 24.5299 20.7293 24.5009 20.7293C22.5861 20.4102 20.6132 20.2796 18.6404 20.3376C16.6095 20.3957 14.5497 20.6568 12.5188 21.121C10.4009 21.5997 8.29752 22.296 6.23764 23.2098C4.09073 24.1527 2.00185 25.3422 0 26.7784C1.00092 27.5037 2.07438 28.1564 3.20586 28.7512C4.33734 29.3314 5.51234 29.8537 6.73085 30.2888C7.93486 30.724 9.18239 31.0867 10.4589 31.3768C11.7065 31.6669 12.983 31.87 14.2595 32.0006C15.2895 32.1021 16.3194 32.1746 17.3494 32.1746C18.3648 32.1746 19.3802 32.1456 20.3666 32.0586C21.3531 31.9716 22.325 31.841 23.2679 31.6524C24.2108 31.4784 25.1247 31.2463 26.0095 30.9851L38.891 27.1265V27.0975Z"
        fill="currentColor"
      />
      <path
        d="M44.8675 30.724C44.6499 30.4629 44.3743 30.2453 44.0697 30.0712C43.7651 29.9117 43.4459 29.7956 43.1123 29.7521C42.9527 29.7376 42.8076 29.7231 42.6481 29.7376C42.4885 29.7376 42.3435 29.7811 42.1984 29.8246C42.0533 29.8682 41.9083 29.9407 41.7777 30.0132C41.6472 30.1003 41.5021 30.2018 41.386 30.3324L32.2037 39.7759C30.7385 41.2845 29.433 43.0252 28.345 44.9401C27.199 46.9564 26.2561 49.1613 25.5743 51.5403C24.849 54.0209 24.4139 56.661 24.2688 59.3882C24.1237 62.2314 24.3123 65.1616 24.878 68.0919C27.5472 66.8588 29.9842 65.3357 32.1456 63.5805C34.2055 61.9123 36.0188 60.041 37.5564 58.0536C39.0215 56.1533 40.2256 54.1224 41.1539 52.0481C42.0533 50.0462 42.6916 47.9863 43.0688 45.8975L45.4623 32.6969C45.5348 32.3197 45.5058 31.957 45.3897 31.6234C45.2882 31.2898 45.1141 30.9851 44.882 30.724"
        fill="currentColor"
      />
      <path
        d="M66.5687 52.0336C65.9305 50.1333 65.1471 48.32 64.2187 46.6228C63.3049 44.9546 62.2604 43.3879 61.0854 41.9518L52.7734 31.841C52.6428 31.696 52.5268 31.5654 52.3962 31.4493C52.2657 31.3333 52.1206 31.2318 51.9901 31.1592C51.845 31.0722 51.7144 31.0142 51.5694 30.9706C51.4243 30.9271 51.2793 30.8836 51.1487 30.8691C50.8441 30.8256 50.5539 30.8691 50.2928 30.9416C50.0317 31.0287 49.7996 31.1737 49.611 31.3768C49.4225 31.5799 49.2919 31.841 49.2339 32.1311C49.1759 32.4358 49.1904 32.7839 49.2919 33.1756L52.991 46.3617C53.5567 48.3635 54.3401 50.3218 55.312 52.2076C56.3129 54.1225 57.5024 55.9357 58.8515 57.5894C60.215 59.2576 61.7237 60.7373 63.3339 61.9848C64.944 63.2323 66.6413 64.2332 68.382 64.9295C68.4836 62.6231 68.353 60.3456 68.0339 58.1552C67.7292 56.0373 67.236 53.9919 66.5832 52.0336"
        fill="currentColor"
      />
      <path
        d="M49.9301 7.96388C49.8141 7.04999 49.5385 6.1361 49.1468 5.20771C48.7551 4.30833 48.2474 3.40895 47.6091 2.53858C46.9854 1.66821 46.2456 0.826851 45.3897 0C44.5919 0.319135 43.9101 0.739814 43.3443 1.27654C42.7641 1.81327 42.3144 2.45154 41.9953 3.19135C41.6761 3.94567 41.502 4.78703 41.473 5.70092C41.4585 6.64382 41.6036 7.65925 41.9372 8.7182L44.5773 17.2768C44.6499 17.4944 44.7514 17.6975 44.882 17.8861C45.0125 18.0747 45.1721 18.2342 45.3462 18.3793C45.5202 18.5244 45.7088 18.6404 45.9119 18.7274C46.115 18.8145 46.3181 18.887 46.5212 18.9305C46.7243 18.974 46.9273 18.9886 47.1159 18.974C47.3045 18.974 47.4786 18.916 47.6381 18.8435C47.7977 18.771 47.9283 18.6694 48.0443 18.5389C48.1459 18.4083 48.2329 18.2487 48.2764 18.0457L49.8141 10.7055C50.0026 9.82066 50.0172 8.89227 49.9011 7.96388"
        fill="currentColor"
      />
    </svg>
  );
}

export interface TokenLogoProps {
  symbol: string;
  size?: number;
  className?: string;
  /** Optional HTTPS token logo URL from Edel Markets API; falls back to inline SVG on error. */
  logoUrl?: string | null;
}

/**
 * Validate that a remote token logo URL uses the HTTPS protocol.
 */
export function isValidHttpsLogoUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    return new URL(trimmed).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Resolve the verified Vercel Blob fallback logo URL for a token symbol, if one exists.
 */
export function getBlobFallbackLogoUrl(symbol: string): string | null {
  const trimmed = symbol.trim();
  if (!trimmed) return null;
  if (trimmed in VERCEL_BLOB_LOGO_FALLBACK_URLS) {
    return VERCEL_BLOB_LOGO_FALLBACK_URLS[trimmed] ?? null;
  }
  const normalized = trimmed.toUpperCase();
  if (normalized === "CC") return VERCEL_BLOB_LOGO_FALLBACK_URLS.CC;
  if (normalized === "EDELX" || normalized === "EDEL") {
    return VERCEL_BLOB_LOGO_FALLBACK_URLS.EDELx;
  }
  return null;
}

/**
 * Build the ordered, deduplicated list of remote HTTPS logo candidates for a token:
 * 1. Explicit HTTPS logoUrl (e.g. from Edel Markets API / assets.edel.finance)
 * 2. Verified Vercel Blob fallback URL (for CC, EDELx)
 */
export function getTokenLogoCandidates(symbol: string, logoUrl?: string | null): string[] {
  const candidates: string[] = [];
  if (isValidHttpsLogoUrl(logoUrl)) {
    candidates.push(logoUrl.trim());
  }
  const blobFallback = getBlobFallbackLogoUrl(symbol);
  if (blobFallback && !candidates.includes(blobFallback)) {
    candidates.push(blobFallback);
  }
  return candidates;
}

/**
 * Circular token logo for Edel Markets assets.
 * Renders the primary remote HTTPS logo when provided, falls back to the verified
 * Vercel Blob URL (for CC and EDELx) on missing or load error, and finally falls
 * back to the self-contained inline SVG or monogram badge.
 */
export function TokenLogo({ symbol, size = 22, className, logoUrl }: TokenLogoProps) {
  const clipId = useId();
  const safeLogoUrl = isValidHttpsLogoUrl(logoUrl) ? logoUrl.trim() : null;
  const candidates = getTokenLogoCandidates(symbol, logoUrl);
  const candidateKey = candidates.join("\n");
  const [failureState, setFailureState] = useState<{ key: string; index: number }>({
    key: candidateKey,
    index: 0,
  });
  const activeIndex = failureState.key === candidateKey ? failureState.index : 0;
  const activeSrc = candidates[activeIndex] ?? null;

  if (activeSrc) {
    const srcKind = activeSrc === safeLogoUrl ? "remote" : "blob-fallback";
    return (
      <img
        key={activeSrc}
        src={activeSrc}
        alt={symbol}
        width={size}
        height={size}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={className}
        data-token-logo={symbol}
        data-token-logo-src={srcKind}
        style={{
          width: size,
          height: size,
          borderRadius: "9999px",
          objectFit: "cover",
          display: "block",
          flexShrink: 0,
        }}
        onError={() =>
          setFailureState({
            key: candidateKey,
            index: activeIndex + 1,
          })
        }
      />
    );
  }

  const normalized = symbol.trim().toUpperCase();

  if (normalized === "USDCX" || normalized === "USDC" || normalized === "USD.E") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <g fill="none">
          <circle fill="#3E73C4" cx="16" cy="16" r="16" />
          <g fill="#FFFFFF">
            <path d="M20.022 18.124c0-2.124-1.28-2.852-3.84-3.156-1.828-.243-2.193-.728-2.193-1.578 0-.85.61-1.396 1.828-1.396 1.097 0 1.707.364 2.011 1.275a.458.458 0 00.427.303h.975a.416.416 0 00.427-.425v-.06a3.04 3.04 0 00-2.743-2.489V9.142c0-.243-.183-.425-.487-.486h-.915c-.243 0-.426.182-.487.486v1.396c-1.829.242-2.986 1.456-2.986 2.974 0 2.002 1.218 2.791 3.778 3.095 1.707.303 2.255.668 2.255 1.639 0 .97-.853 1.638-2.011 1.638-1.585 0-2.133-.667-2.316-1.578-.06-.242-.244-.364-.427-.364h-1.036a.416.416 0 00-.426.425v.06c.243 1.518 1.219 2.61 3.23 2.914v1.457c0 .242.183.425.487.485h.915c.243 0 .426-.182.487-.485V21.34c1.829-.303 3.047-1.578 3.047-3.217z" />
            <path d="M12.892 24.497c-4.754-1.7-7.192-6.98-5.424-11.653.914-2.55 2.925-4.491 5.424-5.402.244-.121.365-.303.365-.607v-.85c0-.242-.121-.424-.365-.485-.061 0-.183 0-.244.06a10.895 10.895 0 00-7.13 13.717c1.096 3.4 3.717 6.01 7.13 7.102.244.121.488 0 .548-.243.061-.06.061-.122.061-.243v-.85c0-.182-.182-.424-.365-.546zm6.46-18.936c-.244-.122-.488 0-.548.242-.061.061-.061.122-.061.243v.85c0 .243.182.485.365.607 4.754 1.7 7.192 6.98 5.424 11.653-.914 2.55-2.925 4.491-5.424 5.402-.244.121-.365.303-.365.607v.85c0 .242.121.424.365.485.061 0 .183 0 .244-.06a10.895 10.895 0 007.13-13.717c-1.096-3.46-3.778-6.07-7.13-7.162z" />
          </g>
        </g>
      </svg>
    );
  }

  if (normalized === "CC") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 512 512"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx="256" cy="256" r="256" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="512" height="512" fill="#f3ff97" />
          <path
            d="M364.88441,307.73299l-6.56929,6.56929c-46.56818,34.73862-68.607,35.45496-93.99604,35.45496-27.66964,0-53.51797-7.77619-75.4906-21.26563-.94822-.58233-1.8879-1.17278-2.81947-1.77989-.04142-.02497-.09137-.05827-.1332-.08325-.88974-.5738-1.77136-1.15593-2.64445-1.75471-.56568-.38254-1.13096-.7736-1.69664-1.17278-2.0211-1.4138-4.00038-2.87754-5.93823-4.38291-.27452-.21604-.54863-.43228-.82314-.65685-.07513-.04995-.14985-.10822-.21645-.16629-.66517-.52406-1.3141-1.04811-1.96262-1.58862-.85685-.69847-1.70476-1.4138-2.53643-2.13724-.72365-.61563-1.43918-1.2475-2.14577-1.87978-.01665-.01665-.0333-.02477-.04183-.04142-.32406-.28284-.64852-.58233-.96446-.87329-.69035-.62375-1.3807-1.26415-2.0544-1.90455-.5738-.54883-1.13948-1.08953-1.69664-1.64669-.26599-.24954-.52385-.50741-.7736-.76507-.66517-.65705-1.32222-1.32243-1.97075-1.99613-.00853,0-.00853-.00832-.00853-.00832-.76507-.79004-1.52202-1.59674-2.27044-2.40343-.04142-.04162-.07472-.08325-.11655-.12467-.63187-.68203-1.25563-1.3807-1.87125-2.07917-.15797-.1665-.30741-.33279-.44873-.50741-.66558-.74862-1.3141-1.50537-1.9545-2.27044-.707-.83999-1.414-1.68831-2.09582-2.55328,0,0-.01665-.00832-.01665-.01665-.6404-.79004-1.27268-1.59674-1.8879-2.40343-.26599-.34091-.53238-.69035-.79837-1.03959-.29929-.39918-.59898-.79857-.88974-1.19776-.15837-.20792-.30781-.41583-.45766-.62375-.33259-.44893-.65705-.89806-.97299-1.3472-.20792-.28284-.40771-.56548-.6071-.85664-.34111-.47391-.66517-.95634-.98964-1.43045-.31634-.45746-.62375-.90659-.93157-1.36385-2.27856-3.40992-4.41621-6.92787-6.40401-10.53738-.28264-.5072-.55715-1.02294-.83167-1.53847-.76507-1.42212-1.50537-2.85277-2.21196-4.29987-.20792-.42416-.41583-.84812-.61563-1.27248-.29929-.6071-.59045-1.23085-.87309-1.84628-.22457-.48223-.44101-.95634-.65705-1.43877-.23309-.5072-.45726-1.02294-.68223-1.53847-.17462-.39918-.34924-.79837-.51533-1.19755-.15797-.36609-.31634-.7403-.46578-1.11451-.17462-.40751-.34111-.81502-.5072-1.22253-.1332-.32446-.26639-.65705-.39106-.98964-.14132-.35776-.28264-.707-.41583-1.06476-.21604-.5405-.42396-1.08933-.62375-1.63816-.41583-1.11451-.81502-2.23734-1.20608-3.35997-.16609-.48243-.33259-.96487-.49055-1.4473-.12467-.36589-.24122-.73177-.35736-1.10598l45.82463,45.82483c-3.24343-9.94673-5.30595-20.41731-6.02107-31.2623l-46.24899-46.24919c-.00853-.04975-.00853-.09137-.00853-.14132-.05807-.56548-.0999-1.13928-.14132-1.71329-.05807-.7068-.0999-1.40547-.14132-2.11247-.0999-1.61339-.17462-3.2351-.21645-4.85682-.01665-.56548-.0333-1.12283-.04142-1.68831-.00853-.78172-.01665-1.56364-.01665-2.34536,0-1.69664.0333-3.39307.08325-5.08159l46.7229,46.7233c.49908-7.49334,1.63004-14.80375,3.35185-21.88958l-47.48837-47.48817c.15797-.83167.32446-1.66334.5072-2.48688.04995-.24934.0999-.49055.15797-.7401.09178-.47411.1998-.93989.30781-1.39715.12467-.5738.25787-1.13948.39918-1.70496.00853-.04995.02518-.10822.04142-.15797.1665-.71532.34964-1.43045.53238-2.14577.10843-.39918.20792-.79837.31634-1.19755.10802-.39918.20792-.79004.32406-1.18923.15797-.57401.32446-1.14781.49908-1.72161.10802-.36609.21645-.73197.33259-1.09786l.00853.00832,48.04553,48.04553c2.18719-6.0296,4.79875-11.85128,7.80908-17.42342l-48.97669-48.97709c1.8879-4.13337,6.22087-12.07585,6.22087-12.07585l49.68369,49.68409c.23309-.35776,11.36885-7.13578,16.01815-9.23161,17.59784-7.95913,37.79098-12.47503,59.25641-12.47503,33.59934,0,64.0718,11.07768,86.40179,29.06679l13.31523,13.31503,36.56013-36.56013,12.59158-12.59158-45.61712-45.61691c-12.32559-13.12376-27.14579-23.92713-43.72109-31.66169-11.46834-5.36422-23.77728-9.25638-36.67627-11.43545l49.61709,49.61749c-6.00442-.8735-12.14204-1.414-18.39621-1.61359l-49.92531-49.92511c-1.83796-.07472-3.68403-.10802-5.53904-.10802-6.31224,0-12.52458.40751-18.61265,1.18923l49.84206,49.84186c-5.17316.59045-10.25454,1.42212-15.21126,2.47836l-49.58419-49.58399c-6.59487,1.56364-13.01554,3.59287-19.21163,6.0296l49.11841,49.11841c-4.5157,1.61339-8.89049,3.41805-13.11543,5.41417l-48.76877-48.76918c-5.4891,2.80282-10.77027,5.95488-15.81836,9.42287l48.34481,48.34481c-3.64261,2.35369-7.12726,4.86534-10.42916,7.52664l-48.14542-48.14522c-4.59083,3.79246-8.94856,7.86755-13.02366,12.20884l48.11172,48.11192c-2.95226,3.20201-5.67996,6.54533-8.15019,10.01333l-48.35334-48.35314c-2.03044,2.59166-3.96423,5.25823-5.81112,7.98634-2.19694,1.34415-5.45295,3.44241-7.00462,4.44707-39.87868,25.72366-66.28417,70.53388-66.28417,121.51523,0,47.31315,22.74582,89.31202,57.89966,115.66755l20.27761,20.27741c8.61598,11.49372,18.77874,21.66461,30.17236,30.17256,9.58937,7.16056,20.0433,13.14873,31.17134,17.74768l-50.36591-50.36571c7.68441,3.19348,15.70993,5.73843,23.99332,7.56806l50.28307,50.29119h.00812c8.99851,1.96262,18.30484,3.06048,27.83573,3.21013l-50.14094-50.13302c1.11431.02497,2.22861.04162,3.34333.04162,4.97336,0,9.88013-.24954,14.7203-.74842l49.9915,49.9915c7.06919-.78172,13.98893-2.09582,20.72553-3.89215l-49.78399-49.78379c4.74067-1.20588,9.38957-2.63633,13.93045-4.30799l49.64227,49.63394c5.81356-2.20384,11.46062-4.79042,16.89124-7.72624l-49.43435-49.44267c4.09175-2.12892,8.07547-4.45783,11.926-6.96929l49.30968,49.30948c6.1628-4.11672,12.00966-8.69922,17.49022-13.71401l-49.11841-49.11841c2.01176-1.79816,5.13336-4.51936,8.86856-7.78999l48.63314,48.63314.02477.02497,44.74403-44.74383-48.64451-48.6443Z"
            fill="#030206"
          />
        </g>
      </svg>
    );
  }

  if (normalized === "EDELX" || normalized === "EDEL") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="15.5" fill="#0F2E22" stroke="#2A5241" />
        <g transform="translate(6.2, 7.2) scale(0.252)" fill="#52E0A8">
          <path d="M21.1645 7.51419C21.9479 8.67468 22.9488 9.80616 24.1093 10.8796C25.2843 11.9386 26.6334 12.925 28.1275 13.7954L38.9201 20.091C39.3843 20.3231 39.6164 20.3957 39.8485 20.4537C40.6318 20.4972 41.2701 20.2651 41.7052 19.8154C41.9664 19.2642 41.9083 18.6259 41.4876 17.9151L34.8438 9.51604C31.2463 5.94753 26.6624 3.13333 21.2371 1.175L19.0756 0.681793C18.9741 1.76975 19.4528 4.03271 21.15 7.5287" />
          <path d="M52.0916 22.4555C52.7298 22.8327 53.2811 22.9342 53.8468 22.8762L61.6076 20.8018C64.7264 19.1626 66.5252 16.508 66.3656 13.2151C63.2903 12.4173 59.3011 12.6494 56.1388 14.6077L51.3082 19.8734C51.0036 20.7003 51.3082 21.6287 52.048 22.4265" />
          <path d="M71.6314 30.4194C69.354 29.0413 67.004 28.0549 64.4654 27.5037L54.9493 25.995C53.5277 26.4447 53.2666 27.5182 54.6012 29.462L64.5524 35.5546C68.7592 37.5274 73.4592 38.2092 77.9126 36.3959C75.9397 34.0604 73.8364 32.0731 71.6169 30.4484" />
          <path d="M38.891 27.0975C40.2111 25.8645 40.037 24.5589 37.9916 23.0938L24.5009 20.7293C16.6095 20.3957 8.29752 22.296 0 26.7784C5.51234 29.8537 12.983 31.87 20.3666 32.0586L38.891 27.0975Z" />
          <path d="M44.8675 30.724C43.7651 29.9117 42.3435 29.7811 41.386 30.3324L32.2037 39.7759C26.2561 49.1613 24.1237 59.3882 24.878 68.0919C34.2055 61.9123 41.1539 54.1224 43.0688 45.8975L45.4623 32.6969C45.5058 31.957 45.2882 31.2898 44.882 30.724" />
          <path d="M66.5687 52.0336C65.1471 48.32 63.3049 44.9546 61.0854 41.9518L52.7734 31.841C51.4243 30.9271 49.611 31.3768 49.2919 33.1756L52.991 46.3617C55.312 52.2076 60.215 59.2576 68.382 64.9295C68.353 60.3456 67.7292 56.0373 66.5832 52.0336" />
          <path d="M49.9301 7.96388C49.1468 5.20771 47.6091 2.53858 45.3897 0C42.7641 1.81327 41.4585 4.78703 41.9372 8.7182L44.5773 17.2768C45.3462 18.3793 47.1159 18.9886 48.2764 18.0457L49.8141 10.7055C50.0172 9.82066 50.0172 8.89227 49.9011 7.96388" />
        </g>
      </svg>
    );
  }

  if (normalized === "NVDAE" || normalized === "NVDA") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="15.25" fill="#0F2E22" stroke="#2A5241" strokeWidth="1.5" />
        <text
          x="16"
          y="19.8"
          textAnchor="middle"
          fill="#8BFBD5"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
          letterSpacing="-0.3"
        >
          NVDA
        </text>
      </svg>
    );
  }

  if (normalized === "SPYE" || normalized === "SPY") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="15.25" fill="#0F2E22" stroke="#2A5241" strokeWidth="1.5" />
        <text
          x="16"
          y="19.8"
          textAnchor="middle"
          fill="#8BFBD5"
          fontSize="9.5"
          fontWeight="800"
          fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
          letterSpacing="-0.2"
        >
          SPY
        </text>
      </svg>
    );
  }

  if (normalized === "QQQE" || normalized === "QQQ") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="15.25" fill="#0F2E22" stroke="#2A5241" strokeWidth="1.5" />
        <text
          x="16"
          y="19.8"
          textAnchor="middle"
          fill="#8BFBD5"
          fontSize="9.5"
          fontWeight="800"
          fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
          letterSpacing="-0.2"
        >
          QQQ
        </text>
      </svg>
    );
  }

  if (normalized === "SPCXE" || normalized === "SPCX") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="15.25" fill="#0F2E22" stroke="#2A5241" strokeWidth="1.5" />
        <text
          x="16"
          y="19.8"
          textAnchor="middle"
          fill="#8BFBD5"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
          letterSpacing="-0.3"
        >
          SPCX
        </text>
      </svg>
    );
  }

  if (normalized === "ANTE" || normalized === "ANT") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="15.25" fill="#0F2E22" stroke="#2A5241" strokeWidth="1.5" />
        <text
          x="16"
          y="19.8"
          textAnchor="middle"
          fill="#8BFBD5"
          fontSize="9.5"
          fontWeight="800"
          fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
          letterSpacing="-0.2"
        >
          ANT
        </text>
      </svg>
    );
  }

  if (normalized === "TTWOE" || normalized === "TTWO") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="15.25" fill="#0F2E22" stroke="#2A5241" strokeWidth="1.5" />
        <text
          x="16"
          y="19.8"
          textAnchor="middle"
          fill="#8BFBD5"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
          letterSpacing="-0.3"
        >
          TTWO
        </text>
      </svg>
    );
  }

  if (normalized === "ETH") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <g fill="none" fillRule="evenodd">
          <circle cx="16" cy="16" r="16" fill="#627EEA" />
          <g fill="#FFFFFF" fillRule="nonzero">
            <path fillOpacity="0.602" d="M16.498 4v8.87l7.497 3.35z" />
            <path d="M16.498 4L9 16.22l7.498-3.35z" />
            <path fillOpacity="0.602" d="M16.498 21.968v6.027L24 17.616z" />
            <path d="M16.498 27.995v-6.028L9 17.616z" />
            <path fillOpacity="0.2" d="M16.498 20.573l7.497-4.353-7.497-3.348z" />
            <path fillOpacity="0.602" d="M9 16.22l7.498 4.353v-7.701z" />
          </g>
        </g>
      </svg>
    );
  }

  if (normalized === "BTC") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        focusable="false"
        data-token-logo={symbol}
      >
        <circle cx="16" cy="16" r="16" fill="#F7931A" />
        <text
          x="16"
          y="21.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="16"
          fontWeight="800"
          fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
        >
          ₿
        </text>
      </svg>
    );
  }

  const monogram = getTokenMonogram(symbol);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
      data-token-logo={symbol}
      data-token-logo-fallback="true"
    >
      <circle cx="16" cy="16" r="15.25" fill="#12261E" stroke="#2A5241" strokeWidth="1.5" />
      <text
        x="16"
        y="19.6"
        textAnchor="middle"
        fill="#8bfbd5"
        fontSize={monogram.length >= 3 ? "9.5" : "11.5"}
        fontWeight="700"
        fontFamily="-apple-system, BlinkMacSystemFont, Inter, sans-serif"
      >
        {monogram}
      </text>
    </svg>
  );
}

/**
 * Official Canton network chain mini-badge SVG (verbatim from edel-markets-frontend
 * `apps/trade/public/brand/bridge/chains/canton.svg`, Shadow DOM safe).
 */
export function CantonChainBadge({ size = 12 }: { size?: number }) {
  const clipId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      data-chain-badge="canton"
      style={{ display: "block", borderRadius: "50%" }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="256" cy="256" r="256" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="512" height="512" fill="#f3ff97" />
        <path
          d="M364.88441,307.73299l-6.56929,6.56929c-46.56818,34.73862-68.607,35.45496-93.99604,35.45496-27.66964,0-53.51797-7.77619-75.4906-21.26563-.94822-.58233-1.8879-1.17278-2.81947-1.77989-.04142-.02497-.09137-.05827-.1332-.08325-.88974-.5738-1.77136-1.15593-2.64445-1.75471-.56568-.38254-1.13096-.7736-1.69664-1.17278-2.0211-1.4138-4.00038-2.87754-5.93823-4.38291-.27452-.21604-.54863-.43228-.82314-.65685-.07513-.04995-.14985-.10822-.21645-.16629-.66517-.52406-1.3141-1.04811-1.96262-1.58862-.85685-.69847-1.70476-1.4138-2.53643-2.13724-.72365-.61563-1.43918-1.2475-2.14577-1.87978-.01665-.01665-.0333-.02477-.04183-.04142-.32406-.28284-.64852-.58233-.96446-.87329-.69035-.62375-1.3807-1.26415-2.0544-1.90455-.5738-.54883-1.13948-1.08953-1.69664-1.64669-.26599-.24954-.52385-.50741-.7736-.76507-.66517-.65705-1.32222-1.32243-1.97075-1.99613-.00853,0-.00853-.00832-.00853-.00832-.76507-.79004-1.52202-1.59674-2.27044-2.40343-.04142-.04162-.07472-.08325-.11655-.12467-.63187-.68203-1.25563-1.3807-1.87125-2.07917-.15797-.1665-.30741-.33279-.44873-.50741-.66558-.74862-1.3141-1.50537-1.9545-2.27044-.707-.83999-1.414-1.68831-2.09582-2.55328,0,0-.01665-.00832-.01665-.01665-.6404-.79004-1.27268-1.59674-1.8879-2.40343-.26599-.34091-.53238-.69035-.79837-1.03959-.29929-.39918-.59898-.79857-.88974-1.19776-.15837-.20792-.30781-.41583-.45766-.62375-.33259-.44893-.65705-.89806-.97299-1.3472-.20792-.28284-.40771-.56548-.6071-.85664-.34111-.47391-.66517-.95634-.98964-1.43045-.31634-.45746-.62375-.90659-.93157-1.36385-2.27856-3.40992-4.41621-6.92787-6.40401-10.53738-.28264-.5072-.55715-1.02294-.83167-1.53847-.76507-1.42212-1.50537-2.85277-2.21196-4.29987-.20792-.42416-.41583-.84812-.61563-1.27248-.29929-.6071-.59045-1.23085-.87309-1.84628-.22457-.48223-.44101-.95634-.65705-1.43877-.23309-.5072-.45726-1.02294-.68223-1.53847-.17462-.39918-.34924-.79837-.51533-1.19755-.15797-.36609-.31634-.7403-.46578-1.11451-.17462-.40751-.34111-.81502-.5072-1.22253-.1332-.32446-.26639-.65705-.39106-.98964-.14132-.35776-.28264-.707-.41583-1.06476-.21604-.5405-.42396-1.08933-.62375-1.63816-.41583-1.11451-.81502-2.23734-1.20608-3.35997-.16609-.48243-.33259-.96487-.49055-1.4473-.12467-.36589-.24122-.73177-.35736-1.10598l45.82463,45.82483c-3.24343-9.94673-5.30595-20.41731-6.02107-31.2623l-46.24899-46.24919c-.00853-.04975-.00853-.09137-.00853-.14132-.05807-.56548-.0999-1.13928-.14132-1.71329-.05807-.7068-.0999-1.40547-.14132-2.11247-.0999-1.61339-.17462-3.2351-.21645-4.85682-.01665-.56548-.0333-1.12283-.04142-1.68831-.00853-.78172-.01665-1.56364-.01665-2.34536,0-1.69664.0333-3.39307.08325-5.08159l46.7229,46.7233c.49908-7.49334,1.63004-14.80375,3.35185-21.88958l-47.48837-47.48817c.15797-.83167.32446-1.66334.5072-2.48688.04995-.24934.0999-.49055.15797-.7401.09178-.47411.1998-.93989.30781-1.39715.12467-.5738.25787-1.13948.39918-1.70496.00853-.04995.02518-.10822.04142-.15797.1665-.71532.34964-1.43045.53238-2.14577.10843-.39918.20792-.79837.31634-1.19755.10802-.39918.20792-.79004.32406-1.18923.15797-.57401.32446-1.14781.49908-1.72161.10802-.36609.21645-.73197.33259-1.09786l.00853.00832,48.04553,48.04553c2.18719-6.0296,4.79875-11.85128,7.80908-17.42342l-48.97669-48.97709c1.8879-4.13337,6.22087-12.07585,6.22087-12.07585l49.68369,49.68409c.23309-.35776,11.36885-7.13578,16.01815-9.23161,17.59784-7.95913,37.79098-12.47503,59.25641-12.47503,33.59934,0,64.0718,11.07768,86.40179,29.06679l13.31523,13.31503,36.56013-36.56013,12.59158-12.59158-45.61712-45.61691c-12.32559-13.12376-27.14579-23.92713-43.72109-31.66169-11.46834-5.36422-23.77728-9.25638-36.67627-11.43545l49.61709,49.61749c-6.00442-.8735-12.14204-1.414-18.39621-1.61359l-49.92531-49.92511c-1.83796-.07472-3.68403-.10802-5.53904-.10802-6.31224,0-12.52458.40751-18.61265,1.18923l49.84206,49.84186c-5.17316.59045-10.25454,1.42212-15.21126,2.47836l-49.58419-49.58399c-6.59487,1.56364-13.01554,3.59287-19.21163,6.0296l49.11841,49.11841c-4.5157,1.61339-8.89049,3.41805-13.11543,5.41417l-48.76877-48.76918c-5.4891,2.80282-10.77027,5.95488-15.81836,9.42287l48.34481,48.34481c-3.64261,2.35369-7.12726,4.86534-10.42916,7.52664l-48.14542-48.14522c-4.59083,3.79246-8.94856,7.86755-13.02366,12.20884l48.11172,48.11192c-2.95226,3.20201-5.67996,6.54533-8.15019,10.01333l-48.35334-48.35314c-2.03044,2.59166-3.96423,5.25823-5.81112,7.98634-2.19694,1.34415-5.45295,3.44241-7.00462,4.44707-39.87868,25.72366-66.28417,70.53388-66.28417,121.51523,0,47.31315,22.74582,89.31202,57.89966,115.66755l20.27761,20.27741c8.61598,11.49372,18.77874,21.66461,30.17236,30.17256,9.58937,7.16056,20.0433,13.14873,31.17134,17.74768l-50.36591-50.36571c7.68441,3.19348,15.70993,5.73843,23.99332,7.56806l50.28307,50.29119h.00812c8.99851,1.96262,18.30484,3.06048,27.83573,3.21013l-50.14094-50.13302c1.11431.02497,2.22861.04162,3.34333.04162,4.97336,0,9.88013-.24954,14.7203-.74842l49.9915,49.9915c7.06919-.78172,13.98893-2.09582,20.72553-3.89215l-49.78399-49.78379c4.74067-1.20588,9.38957-2.63633,13.93045-4.30799l49.64227,49.63394c5.81356-2.20384,11.46062-4.79042,16.89124-7.72624l-49.43435-49.44267c4.09175-2.12892,8.07547-4.45783,11.926-6.96929l49.30968,49.30948c6.1628-4.11672,12.00966-8.69922,17.49022-13.71401l-49.11841-49.11841c2.01176-1.79816,5.13336-4.51936,8.86856-7.78999l48.63314,48.63314.02477.02497,44.74403-44.74383-48.64451-48.6443Z"
          fill="#030206"
        />
      </g>
    </svg>
  );
}

export interface TokenOnChainLogoProps extends TokenLogoProps {
  /** Whether to render the Canton chain mini-badge in the bottom-right corner. Defaults to true. */
  showChainBadge?: boolean;
}

/**
 * Token logo paired with the Canton network mini-badge in the bottom-right corner,
 * matching edel-markets-frontend's `TokenOnChain` component 1:1.
 */
export function TokenOnChainLogo({
  symbol,
  size = 24,
  className,
  logoUrl,
  showChainBadge = true,
}: TokenOnChainLogoProps) {
  const badge = Math.round(size * 0.46);
  const normalized = symbol.trim().toUpperCase();
  const shouldBadge = showChainBadge && normalized !== "CC";

  if (!shouldBadge) {
    return <TokenLogo symbol={symbol} size={size} className={className} logoUrl={logoUrl} />;
  }

  return (
    <span
      className="edel-sw-on-chain"
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "none",
        width: size,
        height: size,
      }}
      aria-hidden="true"
    >
      <TokenLogo symbol={symbol} size={size} className={className} logoUrl={logoUrl} />
      <span
        className="edel-sw-on-chain-badge"
        style={{
          position: "absolute",
          right: -2,
          bottom: -2,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: badge + 4,
          height: badge + 4,
          borderRadius: "9999px",
          background:
            "var(--edel-sw-card-bg, var(--edel-surface-elevated, var(--edel-surface, #0e1312)))",
          lineHeight: 0,
        }}
      >
        <CantonChainBadge size={badge} />
      </span>
    </span>
  );
}
