import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { TokenOnChainLogo } from "../logos.js";
import { formatPartyId } from "../wallet.js";
export function lookupCurrencyLogoUrl(
  logoUrls: Readonly<Record<string, string>> | undefined,
  symbol: string,
): string | undefined {
  if (!logoUrls) return undefined;
  const trimmed = symbol.trim();
  if (!trimmed) return undefined;
  if (Object.hasOwn(logoUrls, trimmed)) {
    return logoUrls[trimmed];
  }
  const upper = trimmed.toUpperCase();
  for (const [key, value] of Object.entries(logoUrls)) {
    if (key.trim().toUpperCase() === upper) {
      return value;
    }
  }
  return undefined;
}

const paths = {
  down: "m6 9 6 6 6-6",
  swap: "M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4",
  check: "m5 12 4 4 10-10",
  back: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16m-7-7 7 7-7 7",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 1 1 18 0",
  settings:
    "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  copy: "M9 9h11v12H9zM5 16H3V3h12v2",
  close: "M6 6l12 12M6 18 18 6",
};
export function Icon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Spinner() {
  return <span className="spin" aria-hidden="true" />;
}
export function Token({
  symbol,
  logos,
  size = 28,
}: {
  symbol: string;
  logos?: Readonly<Record<string, string>>;
  size?: number;
}) {
  return (
    <TokenOnChainLogo symbol={symbol} logoUrl={lookupCurrencyLogoUrl(logos, symbol)} size={size} />
  );
}
export function useModalDialog(visible: boolean, focusInput = false) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!visible || !el) return;
    const trigger = document.activeElement;
    el.showModal();
    // Let touch users browse without opening the keyboard or triggering focus zoom.
    if (focusInput && !window.matchMedia?.("(pointer: coarse)").matches) {
      el.querySelector("input")?.focus({ preventScroll: true });
    }
    return () => {
      el.close();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, [visible, focusInput]);
  return ref;
}

export function Sheet({
  title,
  children,
  close,
  busy = false,
  wallet = false,
  visible = true,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  busy?: boolean;
  wallet?: boolean;
  visible?: boolean;
}) {
  const ref = useModalDialog(visible, true);
  const heading = useId();
  useLayoutEffect(() => {
    const sheet = ref.current;
    const viewport = window.visualViewport;
    if (!visible || !sheet || !viewport) return;

    // A fixed dialog uses the layout viewport, which can extend past the visible screen.
    const fitSheet = () => {
      const { offsetLeft, offsetTop, width, height } = viewport;
      sheet.style.setProperty("--viewport-left", `${offsetLeft}px`);
      sheet.style.setProperty("--viewport-width", `${width}px`);
      sheet.style.setProperty("--viewport-height", `${height}px`);
      sheet.style.setProperty("--viewport-bottom", `${offsetTop + height}px`);
    };
    fitSheet();
    viewport.addEventListener("resize", fitSheet);
    viewport.addEventListener("scroll", fitSheet);
    return () => {
      viewport.removeEventListener("resize", fitSheet);
      viewport.removeEventListener("scroll", fitSheet);
    };
  }, [ref, visible]);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
      onPointerDown={(e) => {
        if (e.target !== e.currentTarget || busy) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          close();
      }}
    >
      <div className="between sheet-heading">
        <h2 id={heading}>{title}</h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Close"
          data-testid={wallet ? "wallet-sheet-close" : undefined}
          disabled={busy}
          onClick={close}
        >
          <Icon name="close" size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Row({
  label,
  children,
  emphasis = false,
}: {
  label: string;
  children: ReactNode;
  emphasis?: boolean;
}) {
  return (
    <div className={emphasis ? "data-row minimum" : "data-row"}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
export function Reference({
  value,
  label,
  full = false,
  onCopyError,
}: {
  value: string;
  label: string;
  full?: boolean;
  onCopyError?: () => void;
}) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (status) {
      const t = setTimeout(() => setStatus(""), 1800);
      return () => clearTimeout(t);
    }
  }, [status]);
  return (
    <button
      type="button"
      className="copy"
      title={value}
      aria-label={`Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setStatus("Copied");
        } catch {
          if (onCopyError) onCopyError();
          else setStatus(value);
        }
      }}
    >
      <span aria-live="polite">{status || (full ? value : formatPartyId(value))}</span>
      <Icon name={status === "Copied" ? "check" : "copy"} />
    </button>
  );
}
export function Amount({ value }: { value: string }) {
  const [previous, setPrevious] = useState(value);
  const [current, setCurrent] = useState(value);
  if (current !== value) {
    setPrevious(current);
    setCurrent(value);
  }
  return (
    <span key={value} className="swap-refresh">
      <span>{value}</span>
      {previous !== value && <span aria-hidden="true">{previous}</span>}
    </span>
  );
}
