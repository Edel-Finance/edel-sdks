export const guidedStyles = `
.edel-guided {
  width: 100%;
  min-width: 0;
  color: var(--edel-text);
  --edel-bg: #020303;
  --edel-surface: #090b0a;
  --edel-surface-hover: #121b18;
  --edel-surface-elevated: #111917;
  --edel-header-bg: var(--edel-bg);
  --edel-scrim: rgba(3, 6, 5, 0.72);
  --edel-well: #060807;
  --edel-surface-raised: #0e1210;
  --edel-border: rgba(255, 255, 255, 0.08);
  --edel-border-strong: rgba(255, 255, 255, 0.14);
  --edel-accent: #8bfbd5;
  --edel-accent-hover: #a4fde0;
  --edel-accent-soft: rgba(139, 251, 213, 0.12);
  --edel-accent-border: rgba(139, 251, 213, 0.28);
  --edel-accent-ink: #03130e;
  --edel-btn-bg: #8bfbd5;
  --edel-btn-hover: #a4fde0;
  --edel-btn-ink: #03130e;
  --edel-text: #f5fbf8;
  --edel-text-secondary: #c5d2cc;
  --edel-text-muted: #9aa8a2;
  --edel-success: #62e0b2;
  --edel-success-soft: rgba(98, 224, 178, 0.12);
  --edel-success-border: rgba(98, 224, 178, 0.28);
  --edel-warning: #f0be6d;
  --edel-warning-soft: rgba(240, 190, 109, 0.12);
  --edel-warning-border: rgba(240, 190, 109, 0.3);
  --edel-danger: #f2738e;
  --edel-danger-soft: rgba(242, 115, 142, 0.1);
  --edel-danger-border: rgba(242, 115, 142, 0.25);
  --edel-font-sans: Alcyone, Arial, Helvetica, sans-serif;
  --edel-font-mono: var(--edel-font-sans);
}

.edel-guided[data-theme="light"] {
  --edel-bg: #fbfcfb;
  --edel-surface: #ffffff;
  --edel-surface-hover: rgba(10, 36, 28, 0.05);
  --edel-surface-elevated: #f5f9f7;
  --edel-header-bg: rgba(231, 238, 236, 0.84);
  --edel-scrim: rgba(10, 36, 28, 0.28);
  --edel-well: #f7faf9;
  --edel-surface-raised: #f0f4f2;
  --edel-border: rgba(10, 36, 28, 0.1);
  --edel-border-strong: rgba(10, 36, 28, 0.16);
  --edel-accent: #006a52;
  --edel-accent-hover: #005441;
  --edel-accent-soft: rgba(0, 150, 110, 0.1);
  --edel-accent-border: rgba(0, 106, 82, 0.26);
  --edel-accent-ink: #032419;
  --edel-btn-bg: #3ae0b1;
  --edel-btn-hover: #2bd3a4;
  --edel-btn-ink: #032419;
  --edel-text: #0b1e17;
  --edel-text-secondary: #3f514a;
  --edel-text-muted: #56685f;
  --edel-success: #0a734f;
  --edel-success-soft: rgba(10, 115, 79, 0.1);
  --edel-success-border: rgba(10, 115, 79, 0.25);
  --edel-warning: #a2650a;
  --edel-warning-soft: rgba(162, 101, 10, 0.1);
  --edel-warning-border: rgba(162, 101, 10, 0.26);
  --edel-danger: #ae2844;
  --edel-danger-soft: rgba(174, 40, 68, 0.08);
  --edel-danger-border: rgba(174, 40, 68, 0.24);
}

.edel-guided[data-framed="true"] {
  box-sizing: border-box;
  padding: 14px 10px 10px;
  border-radius: 36px;
  background: var(--edel-bg);
}
.edel-guided[data-framed="true"] .edel-swap-flow .title {
  margin-bottom: 10px;
}
.edel-guided[data-framed="true"] .edel-swap-flow .title h1.small {
  font-size: clamp(22px, 7vw, 32px);
}
.edel-swap-flow, .edel-swap-flow *, .edel-swap-flow *::before, .edel-swap-flow *::after {box-sizing:border-box}
@media (forced-colors: none) {
  .edel-swap-flow {
    --scroll-thumb: color-mix(in srgb, var(--edel-text-muted) 65%, transparent);
  }

  @supports selector(::-webkit-scrollbar) {
    :where(.edel-swap-flow *)::-webkit-scrollbar {
      width: 10px;
      height: 10px;
    }
    :where(.edel-swap-flow *)::-webkit-scrollbar-button {
      display: none;
    }
    :where(.edel-swap-flow *)::-webkit-scrollbar-track,
    :where(.edel-swap-flow *)::-webkit-scrollbar-corner {
      background: transparent;
    }
    :where(.edel-swap-flow *)::-webkit-scrollbar-thumb {
      background: var(--scroll-thumb) padding-box;
      border: 3px solid transparent;
      border-radius: 999px;
    }
    :where(.edel-swap-flow *)::-webkit-scrollbar-thumb:hover {
      background-color: var(--edel-text-muted);
    }
  }

  @supports not selector(::-webkit-scrollbar) {
    :where(.edel-swap-flow *) {
      scrollbar-width: thin;
      scrollbar-color: var(--scroll-thumb) transparent;
    }
  }
}
.edel-swap-flow {
  font: 400 14px / 1.42 var(--edel-font-sans);
  font-variant-numeric: tabular-nums lining-nums;
  width: 100%;
  min-width: 0;
  h1,
  h2,
  p,
  dl,
  dd,
  ol {
    margin: 0;
  }
  button,
  input {
    font: inherit;
    font-size: inherit;
    font-weight: inherit;
    color: inherit;
  }
  button {
    cursor: pointer;
    background: transparent;
    border: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0;
    line-height: 1.35;
    transition:
      background-color 180ms,
      color 180ms,
      transform 120ms;
    border-radius: 999px;
  }
  b,
  strong {
    font-weight: 500;
  }
  svg,
  img,
  .spin {
    flex: none;
    display: block;
  }
  img,
  .orb {
    border-radius: 50%;
  }
  .muted,
  small,
  .tiny,
  .leg,
  .intro,
  .hint {
    color: var(--edel-text-muted);
  }
  dt {
    color: var(--edel-text-muted);
  }
  dd {
    text-align: right;
    color: var(--edel-text-secondary);
    overflow-wrap: anywhere;
  }
  h2 {
    font-size: 23px;
    line-height: 1.2;
    font-weight: 500;
  }
  p {
    color: var(--edel-text-muted);
    line-height: 1.5;
  }
  .pill,
  .icon-button,
  .secondary,
  .token,
  .flip,
  .field,
  .preset {
    border: 1px solid var(--edel-border-strong);
  }
  .pill {
    padding: 0 15px;
    gap: 8px;
  }
  .pill,
  .icon-button {
    min-height: 44px;
    min-width: 44px;
  }
  .accent,
  .text-link {
    color: var(--edel-accent);
  }
  .timer {
    color: var(--edel-text-muted);
    gap: 5px;
    white-space: nowrap;
    font-size: 13px;
  }
  .line,
  .between,
  .title,
  .balance,
  .rate,
  .rate > .accent,
  .leg-value,
  .payout,
  .token-tail,
  .timer,
  .data-row,
  .steps li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .between,
  .title,
  .rate,
  .data-row {
    justify-content: space-between;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .title {
    padding: 0 10px;
    margin-bottom: 18px;
    min-height: 51px;
  }
  .sound-toggle { margin-top: 14px; }
  .settings {
    color: var(--edel-text-secondary);
  }
  .card,
  .sheet {
    background: var(--edel-surface);
    border: 1px solid var(--edel-border-strong);
    border-radius: 30px;
    box-shadow: none;
  }
  .card {
    padding: 8px;
  }
  .pair {
    position: relative;
    display: grid;
    gap: 5px;
  }
  .well,
  .legs,
  .field {
    background: var(--edel-well);
    border-radius: 24px;
    border: 1px solid var(--edel-border);
  }
  .well {
    padding: 16px 18px;
    min-width: 0;
  }
  .leg,
  .tiny {
    height: 20px;
  }
  .usd-estimate {
    flex: none;
    max-width: 50%;
    font-size: 12px;
    color: var(--edel-text-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .amountline {
    margin: 8px 0 6px;
    min-height: 44px;
  }
  .amount {
    font-weight: 500;
    font-size: 40px;
    line-height: 1.1;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    white-space: nowrap;
    min-width: 0;
  }
  output.amount {
    flex: 1;
    container-type: inline-size;
    overflow: auto hidden;
  }
  .recipient {
    min-height: 44px;
    margin-block: -12px;
    gap: 4px;
    color: var(--edel-text-secondary);
    max-width: 52%;
  }
  .token {
    font-size: 16px;
    font-weight: 500;
    padding: 0 12px 0 7px;
    background: var(--edel-surface-raised);
    min-height: 44px;
    gap: 8px;
  }
  .balance {
    gap: 7px;
    font-size: 13px;
    min-width: 0;
    flex-shrink: 1;
  }
  .text-link {
    font-weight: 500;
    min-height: 36px;
  }
  .eta {
    gap: 4px;
    font-size: 13px;
  }
  .flip {
    width: 44px;
    height: 44px;
    position: absolute;
    left: 50%;
    top: 50%;
    margin: -22px;
    color: var(--edel-accent);
    background: var(--edel-surface-raised);
    outline: 4px solid var(--edel-surface);
    z-index: 2;
  }
  .quote {
    margin: 4px 18px 18px;
  }
  .rate {
    width: 100%;
    min-height: 46px;
    border-radius: 8px;
    font-weight: 500;
    line-height: 20px;
    text-align: left;
    flex-wrap: wrap;
    overflow-wrap: anywhere;
    padding-block: 8px;
  }
  .breakout {
    display: grid;
    grid-template-rows: 0fr;
    overflow: hidden;
    transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .totals {
    border-top: 1px solid var(--edel-border-strong);
    padding-top: 12px;
  }
  .data-row {
    line-height: 20px;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex-wrap: wrap;
  }
  .primary,
  .secondary {
    width: 100%;
    height: 56px;
    gap: 9px;
    font-size: 18px;
    font-weight: 500;
    background: var(--edel-btn-bg);
    color: var(--edel-btn-ink);
    transition:
      transform 180ms ease-out,
      background-color 180ms;
    padding: 0 8px;
  }
  .secondary {
    color: var(--edel-text);
    background: var(--edel-surface-raised);
    font-size: 16px;
  }
  .ghost {
    width: 100%;
    min-height: 44px;
    margin-top: 4px;
    color: var(--edel-text-secondary);
    font-size: 14px;
    font-weight: 500;
  }
  .legs {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 20px 18px;
  }
  .leg-cell {
    display: grid;
    gap: 8px;
    min-width: 0;
  }
  .leg-value {
    gap: 6px;
    color: var(--edel-text-secondary);
    font-size: 16px;
    white-space: nowrap;
  }
  .across {
    color: var(--edel-accent);
    margin-top: 22px;
  }
  .facts {
    padding: 19px 18px;
  }
  .escrow-toggle,
  .copy {
    min-height: 36px;
    margin: -8px 0;
    gap: 6px;
  }
  .escrow-toggle {
    gap: 3px;
  }
  .escrow-id {
    flex-basis: 100%;
    padding: 10px 12px;
    background: var(--edel-surface-raised);
    border-radius: 10px;
    text-align: left;
    word-break: break-all;
    text-wrap: balance;
    user-select: all;
  }
  .escrow-id code {
    font: 13px/1.5 ui-monospace, monospace;
  }
  .copy {
    color: var(--edel-text-secondary);
    font-size: inherit;
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  .notice {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    padding: 12px 14px;
    color: var(--edel-warning);
    background: var(--edel-warning-soft);
    margin: 0 8px 14px;
    border-radius: 16px;
    line-height: 1.5;
    font-size: 14px;
  }
  .status-intro,
  .result-head {
    padding: 20px 14px 22px;
    text-align: center;
    display: flex;
    align-items: center;
    flex-direction: column;
    gap: 8px;
  }
  .orb {
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    background: var(--edel-accent-soft);
    color: var(--edel-accent);
    margin-bottom: 9px;
  }
  .progress-copy {
    margin: 21px 18px 8px;
    min-height: 72px;
  }
  .steps {
    list-style: none;
    position: relative;
    margin: 0 18px;
    padding: 0 0 11px;
    border-bottom: 1px solid var(--edel-border);
  }
  .indicator {
    width: 23px;
    height: 23px;
    display: grid;
    place-items: center;
    border: 1px solid var(--edel-border-strong);
    border-radius: 50%;
  }
  .upcoming,
  .complete {
    color: var(--edel-text-muted);
  }
  .active {
    font-weight: 500;
    color: var(--edel-text);
  }
  .result-head {
    padding: 24px 14px;
    border-bottom: 1px solid var(--edel-border);
    margin-inline: 10px;
  }
  .payout {
    font-size: 24px;
    gap: 9px;
    line-height: 1.15;
    letter-spacing: 0;
    justify-content: center;
  }
  .spin {
    width: 18px;
    height: 18px;
    display: inline-block;
    border-radius: 50%;
    border: 2px solid var(--edel-accent-border);
    border-top-color: var(--edel-accent);
    border-right-color: var(--edel-accent);
    animation: edel-guided-spin 0.95s linear infinite;
  }
  .shimmer {
    display: inline-block;
    background: var(--edel-accent-border);
    height: 13px;
    border-radius: 8px;
    transform-origin: left;
    animation: edel-guided-breathe 1.15s ease-in-out infinite;
  }
  .sheet {
    width: 416px;
    max-width: 100%;
    overflow: auto;
    overflow-wrap: anywhere;
    padding: 20px;
    color: var(--edel-text, inherit);
    margin: auto;
    max-height: 85dvh;
    animation: edel-guided-sheet-in 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .sheet-heading {
    margin-bottom: 14px;
  }
  .choice {
    width: 100%;
    display: flex;
    justify-content: flex-start;
    gap: 12px;
    min-height: 68px;
    padding: 11px 13px;
    text-align: left;
    border-radius: 17px;
  }
  .field {
    min-height: 48px;
    display: flex;
    align-items: center;
    padding: 0 16px;
    gap: 12px;
  }

  .party-field {
    flex-direction: column;
    align-items: stretch;
    border-radius: 16px;
    gap: 0;
    padding-top: 10px;
  }
  .hint {
    margin: 10px 4px 20px;
  }
  .presets {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }
  .preset {
    font-size: 14px;
    min-height: 44px;
    padding: 0 16px;
    flex: 1;
  }
  .picked {
    background: var(--edel-accent-soft);
    color: var(--edel-accent);
    border-color: var(--edel-accent-border);
  }
  .tokens {
    margin-top: 12px;
  }
  .amount,
  .leg-value,
  .payout,
  .tiny,
  .leg {
    min-width: 0;
  }
  .token,
  .recipient {
    flex: none;
  }
  .leg-value,
  .payout {
    flex-wrap: wrap;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .swap-refresh {
    position: relative;
    display: inline-grid;
    vertical-align: bottom;
  }
  output.amount .swap-refresh {
    /* Keep font overhang and the fading value out of the scrollable area. */
    overflow: clip;
    flex: none;
    font-size: clamp(20px, 19cqi, 1em);
  }
  button:disabled {
    cursor: default;
  }
  .title h1 {
    font-weight: 500;
    line-height: 1.06;
    font-size: 46px;
  }
  .breakout > div {
    min-height: 0;
    overflow: hidden;
  }
  .breakout dl {
    padding: 0 0 12px;
  }
  .minimum dd {
    font-weight: 500;
    color: var(--edel-text);
  }
  .leg-value b {
    font-size: 23px;
    color: var(--edel-text);
    line-height: 1.22;
  }
  .approved svg {
    stroke-width: 2.2;
  }
  .status-intro p,
  .result-head p {
    max-width: 36ch;
  }
  .progress-copy p {
    margin-top: 6px;
  }
  .steps li {
    height: 44px;
    position: relative;
    gap: 13px;
  }
  .payout b {
    font-size: 38px;
  }
  .choice b {
    font-size: 16px;
    display: block;
  }
  .choice small {
    font-size: 13px;
    display: block;
    margin-top: 2px;
  }
  .field input {
    padding: 0;
    background: none;
    border: 0;
    width: 100%;
    min-width: 0;
    height: 44px;
    outline: none;
    font-size: 16px;
  }
  .party-field span {
    color: var(--edel-text-muted);
    font-size: 13px;
  }
  input.amount {
    border: 0;
    background: none;
    width: 100%;
    padding: 0;
    outline: 0;
  }
  .balance span,
  .recipient span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rate svg {
    transition: transform 260ms ease-out;
  }
  .payout b,
  .leg-value b {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .data-row dd {
    max-width: 100%;
    margin-left: auto;
  }
  .swap-refresh span {
    grid-area: 1 / 1;
  }
  .presets button {
    min-width: 0;
    padding-inline: 4px;
  }
  .choice span {
    overflow-wrap: anywhere;
  }
  .swap-refresh span + span {
    position: absolute;
    white-space: nowrap;
    pointer-events: none;
    top: 0;
    left: 0;
    animation: edel-guided-disappear 180ms forwards;
  }
  .invalid .amount {
    color: var(--edel-danger);
  }
  .title .line {
    gap: 12px;
  }
  .title .icon-button {
    border: 0;
    margin-left: -10px;
    min-width: 38px;
  }
  .well.invalid,
  .field.invalid {
    border-color: var(--edel-danger);
  }
  .amount .shimmer {
    height: 30px;
  }
  .recipient.accent {
    color: var(--edel-accent);
  }
  .token .icon,
  .recipient .icon {
    color: var(--edel-text-muted);
  }
  .rate > .accent {
    gap: 5px;
  }
  .breakout[aria-hidden="false"] {
    grid-template-rows: 1fr;
  }
  .data-row + .data-row {
    margin-top: 8px;
  }
  .primary:disabled {
    background: var(--edel-surface-raised);
    color: var(--edel-text-muted);
    font-size: 16px;
  }
  .pill:hover,
  .icon-button:hover,
  .token:hover,
  .choice:hover:not(:disabled),
  .preset:hover,
  .secondary:hover,
  .ghost:hover,
  .flip:hover {
    background: var(--edel-accent-soft);
  }
  .leg-cell:last-child {
    text-align: right;
  }
  .facts .minimum {
    border-top: 1px solid var(--edel-border);
    padding-top: 14px;
  }
  .escrow-toggle:hover,
  .copy:hover,
  .copy .icon {
    color: var(--edel-accent);
  }
  .notice .icon {
    margin-top: 1px;
  }
  .notice.info {
    color: var(--edel-text-secondary);
    background: var(--edel-surface-raised);
  }
  .notice.error {
    color: var(--edel-danger);
    background: var(--edel-danger-soft);
  }
  .notice.success {
    color: var(--edel-accent);
    background: var(--edel-accent-soft);
  }
  .form-card > .notice {
    margin: 10px 4px 0;
  }
  .orb.approved {
    background: var(--edel-accent);
    color: var(--edel-btn-ink);
  }
  .orb.amber {
    background: var(--edel-warning-soft);
    color: var(--edel-warning);
  }
  .orb.red {
    background: var(--edel-danger-soft);
    color: var(--edel-danger);
  }
  .complete .indicator {
    background: var(--edel-accent);
    color: var(--edel-btn-ink);
    border: none;
  }
  .complete .icon {
    stroke-width: 2.5;
  }
  .active .indicator {
    border: none;
  }
  .steps + .facts {
    padding-bottom: 7px;
  }
  .sheet-heading .icon-button {
    margin: -5px -5px -5px 0;
    border: none;
  }
  .sheet .intro {
    margin: 0 0 18px;
  }
  .sheet .notice {
    margin: 15px 0 0;
  }
  .field:focus-within {
    border-color: var(--edel-accent);
  }
  .token-tail .icon {
    color: var(--edel-accent);
  }
  .well:focus-within {
    border-color: var(--edel-accent);
  }
  .tiny .text-link {
    min-height: 40px;
    margin-block: -10px;
  }
  .text-link:hover,
  .rate:hover > .accent {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  button:active:not(:disabled) {
    transform: scale(0.98);
  }
  .title h1.small {
    font-size: 38px;
  }
  .swap-refresh span:first-child {
    animation: edel-guided-appear 220ms ease-out;
  }
  .escrow-toggle[aria-expanded="true"] .icon,
  .rate[aria-expanded="true"] .icon {
    transform: rotate(180deg);
  }
  .primary:hover:not(:disabled) {
    background: var(--edel-btn-hover);
    transform: translateY(-2px);
  }
  .primary:active:not(:disabled) {
    transform: scale(0.98);
  }
  .facts .data-row + .data-row {
    margin-top: 13px;
  }
  .leg-cell:last-child .leg-value {
    justify-content: flex-end;
  }
  .sheet::backdrop {
    background: #0009;
    animation: edel-guided-appear 190ms ease-out;
  }
  .steps li:not(:last-child):after {
    content: "";
    position: absolute;
    left: 11px;
    top: 35px;
    width: 1px;
    height: 18px;
    background: var(--edel-border-strong);
  }
  .steps li.complete:after {
    background: var(--edel-accent-border);
  }
  .field input::placeholder {
    color: var(--edel-text-muted);
  }
  @media (max-width: 680px) {
    .pill {
      padding: 0 12px;
      font-size: 13px;
      gap: 6px;
    }
    .title {
      min-height: 44px;
      margin-bottom: 15px;
      padding-inline: 9px;
    }
    .title h1 {
      font-size: 36px;
    }
    .title h1.small {
      font-size: 30px;
    }
    .title .line {
      gap: 5px;
    }
    .timer {
      font-size: 12px;
      gap: 4px;
    }
    .well {
      padding: 16px;
    }
    .amount {
      font-size: 36px;
    }
    .token {
      font-size: 15px;
      gap: 6px;
      padding-right: 9px;
    }
    .token img {
      width: 26px;
      height: 26px;
    }
    .quote {
      margin-inline: 13px;
    }
    .balance,
    .eta,
    .recipient,
    .tiny {
      font-size: 13px;
    }
    .sheet {
      inset: auto auto max(0px, 100% - var(--viewport-bottom, 100%)) var(--viewport-left, 0px);
      width: var(--viewport-width, 100%);
      max-height: min(85dvh, var(--viewport-height, 100dvh));
      margin: 0;
      border-radius: 28px 28px 0 0;
      padding: 20px 20px 24px;
    }
    .legs {
      padding: 16px 13px;
      gap: 5px;
    }
    .leg-cell {
      gap: 6px;
    }
    .leg-value {
      font-size: 13px;
      gap: 4px;
      flex-wrap: wrap;
    }
    .leg-value b {
      font-size: 19px;
    }

    .facts {
      padding: 17px 13px;
    }
    .progress-copy,
    .steps {
      margin-inline: 13px;
    }
    .leg-value img {
      width: 21px;
      height: 21px;
    }
    .payout {
      font-size: 20px;
    }
    .payout b {
      font-size: 32px;
    }
    .notice {
      font-size: 13px;
    }
  }
  @media (max-width: 374px) {
    .amount {
      font-size: 30px;
    }
    .title h1.small {
      font-size: 25px;
    }
    .title h1 {
      font-size: 32px;
    }
    .timer {
      font-size: 11px;
    }
    .quote,
    .facts,
    .steps li,
    .leg,
    .sheet {
      font-size: 13px;
    }
    .quote {
      margin-inline: 10px;
    }
    .well {
      padding: 14px 11px 18px;
    }
    .leg-value b {
      font-size: 17px;
    }
    .payout b {
      font-size: 27px;
    }
    .choice {
      gap: 9px;
    }
  }
}
@keyframes edel-guided-spin {
  to {
    transform: rotate(1turn);
  }
}
@keyframes edel-guided-breathe {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 1;
  }
}
@keyframes edel-guided-appear {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes edel-guided-disappear {
  to {
    opacity: 0;
    visibility: hidden;
  }
}
@keyframes edel-guided-sheet-in {
  from {
    opacity: 0.3;
    transform: translateY(14px) scale(0.98);
  }
}
@keyframes edel-guided-sheet-up {
  from {
    transform: translateY(95%);
  }
}
@keyframes edel-guided-confirmed {
  0% {
    opacity: 0;
    transform: scale(0.62) rotate(-10deg);
  }
  62% {
    opacity: 1;
    transform: scale(1.12) rotate(4deg);
  }
  100% {
    transform: none;
  }
}
@media (max-width: 680px) {
  .edel-swap-flow .sheet {
    animation: edel-guided-sheet-up 375ms cubic-bezier(0.22, 1, 0.36, 1);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .edel-swap-flow .live-check {
    animation: edel-guided-confirmed 520ms 150ms backwards;
  }
  .edel-swap-flow .notice,
  .edel-swap-flow .complete .indicator,
  .edel-swap-flow .progress-copy h2 {
    animation: edel-guided-appear 220ms ease-out;
  }
}
@media (prefers-reduced-motion: reduce) {
  .edel-swap-flow *, .edel-swap-flow *::before, .edel-swap-flow *::after {
    transition: none !important;
    animation: none !important;
  }
  .edel-swap-flow .swap-refresh span + span {
    display: none;
  }
}
.edel-swap-flow .slippage-input {
  white-space: nowrap;
}
.edel-swap-flow .slippage-input input {
  text-align: right;
  flex: 1;
  width: auto;
}
.edel-swap-flow .sheet:has(.tokens) {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.edel-swap-flow .tokens {
  overflow-y: auto;
  overscroll-behavior: contain;
}

.edel-swap-flow {
.swaps-modal-subtitle {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--edel-text-secondary);
  line-height: 1.45;
}

.swaps-wallet-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.swaps-wallet-option {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 14px;
  border-radius: 14px;
  background: var(--edel-surface-elevated);
  border: 1px solid var(--edel-border);
  color: var(--edel-text);
  cursor: pointer;
  text-align: left;
  transition:
    border-color 150ms ease,
    background-color 150ms ease;
}

.swaps-wallet-option:disabled {
  opacity: 0.65;
  cursor: wait;
}

.swaps-wallet-option:focus-visible {
  outline: 2px solid var(--edel-accent);
  outline-offset: 2px;
}

.swaps-wallet-option:hover:not(:disabled) {
  border-color: var(--edel-accent-border);
  background: var(--edel-surface-hover);
}

.swaps-wallet-option-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.swaps-wallet-logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid var(--edel-border);
}

.swaps-wallet-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.swaps-wallet-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--edel-text);
}

.swaps-wallet-desc {
  font-size: 12px;
  color: var(--edel-text-secondary);
}

.swaps-wallet-action {
  font-size: 12px;
  font-weight: 600;
  color: var(--edel-accent);
  flex-shrink: 0;
}

.swaps-modal-error {
  margin-top: 14px;
  padding: 11px 12px;
  border-radius: 12px;
  background: var(--edel-danger-soft);
  border: 1px solid var(--edel-danger-border);
  color: var(--edel-danger);
  font-size: 12.5px;
  line-height: 1.45;
}

.swaps-modal-install-link {
  display: inline-block;
  margin-top: 6px;
  color: var(--edel-accent);
  font-weight: 600;
  text-decoration: none;
}

.swaps-modal-install-link:hover {
  text-decoration: underline;
}

}
.edel-swap-flow .swaps-wallet-option {
  width: 100%;
  justify-content: space-between;
  border: 1px solid var(--edel-border-strong);
  background: var(--edel-well);
  border-radius: 18px;
  min-height: 68px;
  padding: 12px;
}
.edel-swap-flow .swaps-wallet-option:hover {
  border-color: var(--edel-accent-border);
}
.edel-swap-flow .swaps-modal-subtitle {
  margin-bottom: 18px;
}

`;
