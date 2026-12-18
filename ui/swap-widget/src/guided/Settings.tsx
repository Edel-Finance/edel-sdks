import { useState } from "react";
import { getTokenDisplayName } from "../logos.js";
import {
  isValidCantonPartyId,
  parseCustomSlippagePercent,
  SLIPPAGE_PRESETS_BPS,
} from "../widget.js";
import { Icon, Sheet, Token } from "./Controls.js";
import type { Sounds } from "./useSounds.js";

interface Props {
  close: () => void;
}
export function AssetPicker({
  sending,
  symbols,
  names,
  selected,
  logos,
  balance,
  onSelect,
  close,
}: Props & {
  sending: boolean;
  symbols: readonly string[];
  names: Record<string, string>;
  selected: string;
  logos: Record<string, string>;
  balance: (asset: string) => string | undefined;
  onSelect: (asset: string) => void;
}) {
  const [text, setText] = useState("");
  const matches = symbols.filter((symbol) =>
    `${symbol} ${getTokenDisplayName(symbol, names[symbol])}`
      .toLowerCase()
      .includes(text.trim().toLowerCase()),
  );
  return (
    <Sheet title={sending ? "You send" : "You receive"} close={close}>
      <label className="field">
        <input
          aria-label="Search tokens"
          placeholder="Search name or symbol"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="tokens">
        {matches.map((symbol) => (
          <button
            type="button"
            className="choice"
            aria-pressed={selected === symbol}
            key={symbol}
            onClick={() => {
              onSelect(symbol);
              close();
            }}
          >
            <Token symbol={symbol} logos={logos} size={32} />
            <span className="grow">
              <b>{symbol}</b>
              <small>{getTokenDisplayName(symbol, names[symbol])}</small>
            </span>
            <span className="token-tail">
              {balance(symbol)}
              {selected === symbol && <Icon name="check" />}
            </span>
          </button>
        ))}
        {!matches.length && (
          <div className="hint">
            No matching tokens.{" "}
            <button type="button" className="text-link" onClick={() => setText("")}>
              Clear search
            </button>
          </div>
        )}
      </div>
    </Sheet>
  );
}
export function Slippage({
  sounds,
  bps,
  apply,
  close,
}: Props & { sounds?: Sounds; bps: number; apply: (bps: number) => void }) {
  const [value, setValue] = useState(String(bps / 100));
  const valid = /^\d*\.?\d{0,2}$/.test(value) ? parseCustomSlippagePercent(value) : null;
  return (
    <Sheet title="Slippage settings" close={close}>
      <p className="intro">Set how much the price can move before the swap is cancelled.</p>
      <div className="presets">
        {SLIPPAGE_PRESETS_BPS.map((p) => (
          <button
            type="button"
            className={valid === p ? "preset picked" : "preset"}
            key={p}
            aria-pressed={valid === p}
            onClick={() => setValue(String(p / 100))}
          >
            {p / 100}%
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) {
            apply(valid);
            close();
          }
        }}
      >
        <label className="field slippage-input">
          Custom{" "}
          <input
            inputMode="decimal"
            aria-label="Custom slippage"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(",", "."))}
          />
          %
        </label>
        <p className="hint" role="alert">
          {valid ? "" : "Enter 0.01% to 50% with up to two decimal places."}
        </p>
        <button className="primary" type="submit" disabled={!valid}>
          Save slippage
        </button>
      </form>
      {sounds && (
        <button
          type="button"
          className="pill sound-toggle"
          aria-pressed={sounds.enabled}
          onClick={sounds.toggle}
        >
          Swap sounds {sounds.enabled ? "on" : "off"}
        </button>
      )}
    </Sheet>
  );
}
export function Recipient({
  recipient,
  apply,
  close,
}: Props & { recipient: string; apply: (value: string) => void }) {
  const [value, setValue] = useState(recipient);
  const valid = isValidCantonPartyId(value);
  return (
    <Sheet title="Recipient" close={close}>
      <p className="intro">By default the receiving wallet is the sending wallet.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) {
            apply(value.trim());
            close();
          }
        }}
      >
        <label className="field party-field">
          <span>Canton party ID</span>
          <input
            placeholder="name::1220…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoCapitalize="none"
            spellCheck={false}
          />
        </label>
        <p className="hint" role="alert">
          {!valid && value
            ? "Use a name, then ::1220 and 64 lowercase hexadecimal characters."
            : ""}
        </p>
        <button type="submit" className="primary" disabled={!valid}>
          Use recipient
        </button>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            apply("");
            close();
          }}
        >
          Use sending wallet
        </button>
      </form>
    </Sheet>
  );
}
