import type { EdelClient, EdelNetwork } from "@edel-finance/sdk";
import {
  createSupaWalletAdapter,
  EdelBrandMark,
  EdelSwapWidget,
  formatPartyId,
  LOOP_WALLET_LOGO_DATA_URI,
  LoopWalletNotFoundError,
  SUPA_WALLET_LOGO_DATA_URI,
  SupaWalletNotFoundError,
  type SwapWidgetWalletAccount,
  type SwapWidgetWalletAdapter,
} from "@edel-finance/swap-widget";
import { createLoopSdkWalletAdapter } from "@edel-finance/swap-widget/loop";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { resolveNetworkFromSearch, syncNetworkToUrl } from "./network.js";
import { createEdelTestWalletAdapter } from "./testWalletAdapter.js";

export interface AppProps {
  /** Override network (defaults to resolving `?network=testnet`, otherwise `"mainnet"`). */
  initialNetwork?: EdelNetwork;
  /** Optional custom wallet adapters (useful for testing or custom wallet setups). */
  walletAdapters?: readonly SwapWidgetWalletAdapter[];
  /** Optional pre-configured EdelClient (useful for testing). */
  client?: EdelClient;
}

interface ConnectedWalletState {
  partyId: string;
  adapter: SwapWidgetWalletAdapter;
  connectedViaWidget: boolean;
}

interface WalletModalError {
  message: string;
  installUrl?: string;
  installLabel?: string;
}

function resolveAdapterIcon(adapter: SwapWidgetWalletAdapter): string {
  if (adapter.icon) return adapter.icon;
  return adapter.name.toLowerCase().includes("loop")
    ? LOOP_WALLET_LOGO_DATA_URI
    : SUPA_WALLET_LOGO_DATA_URI;
}

export function App({ initialNetwork, walletAdapters: providedAdapters, client }: AppProps) {
  const [network, setNetwork] = useState<EdelNetwork>(() => {
    if (initialNetwork) return initialNetwork;
    if (typeof window === "undefined") return "mainnet";
    return resolveNetworkFromSearch(window.location.search);
  });

  const [connectedWallet, setConnectedWallet] = useState<ConnectedWalletState | null>(null);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [connectingName, setConnectingName] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<WalletModalError | null>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [copiedPartyId, setCopiedPartyId] = useState(false);
  const [widgetResetKey, setWidgetResetKey] = useState(0);

  const lastConnectedAdapterRef = useRef<SwapWidgetWalletAdapter | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const baseAdapters = useMemo<readonly SwapWidgetWalletAdapter[]>(() => {
    if (providedAdapters && providedAdapters.length > 0) {
      if (network !== "testnet") {
        return providedAdapters;
      }
      const hasTestWallet = providedAdapters.some(
        (adapter) => adapter.name.trim().toLowerCase() === "edel test wallet",
      );
      return hasTestWallet
        ? providedAdapters
        : [...providedAdapters, createEdelTestWalletAdapter()];
    }
    const adapters: SwapWidgetWalletAdapter[] = [
      createSupaWalletAdapter(),
      createLoopSdkWalletAdapter({
        appName: "Edel Swaps",
        network,
      }),
    ];
    if (network === "testnet") {
      adapters.push(createEdelTestWalletAdapter());
    }
    return adapters;
  }, [providedAdapters, network]);

  // Wrap adapters so connecting inside <EdelSwapWidget /> records which adapter became active.
  const syncedAdapters = useMemo<readonly SwapWidgetWalletAdapter[]>(() => {
    return baseAdapters.map((adapter) => {
      const wrapped: SwapWidgetWalletAdapter = {
        name: adapter.name,
        subtitle: adapter.subtitle,
        icon: resolveAdapterIcon(adapter),
        async connect() {
          const account = await adapter.connect();
          lastConnectedAdapterRef.current = wrapped;
          return account;
        },
        disconnect: adapter.disconnect
          ? () => adapter.disconnect?.() ?? Promise.resolve()
          : undefined,
        getBalances: adapter.getBalances
          ? () => adapter.getBalances?.() ?? Promise.resolve({})
          : undefined,
        signAllocation: adapter.signAllocation
          ? (instructions) => {
              if (!adapter.signAllocation) {
                return Promise.reject(new Error("Wallet adapter does not support signing."));
              }
              return adapter.signAllocation(instructions);
            }
          : undefined,
        submitTransaction: adapter.submitTransaction
          ? (payload, options) => {
              if (!adapter.submitTransaction) {
                return Promise.reject(
                  new Error("Wallet adapter does not support transaction submission."),
                );
              }
              return adapter.submitTransaction(payload, options);
            }
          : undefined,
      };
      return wrapped;
    });
  }, [baseAdapters]);

  // Close wallet modal on Escape
  useEffect(() => {
    if (!walletModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !connectingName) {
        setWalletModalOpen(false);
        setWalletError(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [walletModalOpen, connectingName]);

  // Close account dropdown on outside click or Escape
  useEffect(() => {
    if (!accountMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        event.target instanceof Node &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [accountMenuOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleNavbarConnect = useCallback(async (adapter: SwapWidgetWalletAdapter) => {
    setConnectingName(adapter.name);
    setWalletError(null);
    try {
      const account = await adapter.connect();
      setConnectedWallet({
        partyId: account.partyId,
        adapter,
        connectedViaWidget: false,
      });
      setWalletModalOpen(false);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      if (err instanceof SupaWalletNotFoundError) {
        setWalletError({
          message: error.message,
          installUrl: err.installUrl,
          installLabel: "Install Supa Wallet",
        });
      } else if (err instanceof LoopWalletNotFoundError) {
        setWalletError({
          message: error.message,
          installUrl: err.installUrl,
          installLabel: "Install Loop Wallet",
        });
      } else {
        setWalletError({ message: error.message });
      }
    } finally {
      setConnectingName(null);
    }
  }, []);

  const handleNavbarDisconnect = useCallback(async () => {
    const active = connectedWallet;
    setAccountMenuOpen(false);
    setCopiedPartyId(false);
    setConnectedWallet(null);
    lastConnectedAdapterRef.current = null;

    if (active) {
      try {
        await active.adapter.disconnect?.();
      } catch {
        // Ignore provider disconnect errors and clear local session state
      }
      // If the user connected inside the widget, reset the widget instance so internal party state clears too.
      if (active.connectedViaWidget) {
        setWidgetResetKey((k) => k + 1);
      }
    }
  }, [connectedWallet]);

  const handleWidgetWalletConnect = useCallback(
    (account: SwapWidgetWalletAccount) => {
      const adapter = lastConnectedAdapterRef.current ?? syncedAdapters[0];
      if (!adapter) return;
      setConnectedWallet({
        partyId: account.partyId,
        adapter,
        connectedViaWidget: true,
      });
    },
    [syncedAdapters],
  );

  const handleWidgetWalletDisconnect = useCallback(() => {
    setConnectedWallet(null);
    setAccountMenuOpen(false);
    setCopiedPartyId(false);
    lastConnectedAdapterRef.current = null;
  }, []);

  const handleCopyPartyId = useCallback(async () => {
    if (!connectedWallet) return;
    try {
      await navigator.clipboard?.writeText(connectedWallet.partyId);
      setCopiedPartyId(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopiedPartyId(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }, [connectedWallet]);

  const handleNetworkChange = useCallback(
    async (nextNetwork: EdelNetwork) => {
      if (nextNetwork === network) return;
      const active = connectedWallet;
      setAccountMenuOpen(false);
      setCopiedPartyId(false);
      setWalletModalOpen(false);
      setWalletError(null);
      setConnectingName(null);
      setConnectedWallet(null);
      lastConnectedAdapterRef.current = null;
      setNetwork(nextNetwork);
      syncNetworkToUrl(nextNetwork);

      if (active) {
        try {
          await active.adapter.disconnect?.();
        } catch {
          // Ignore provider disconnect errors and clear local session state
        }
      }
    },
    [network, connectedWallet],
  );

  const businessId = network === "testnet" ? "edel-testnet" : "edel-internal";
  const defaultFromAsset = network === "testnet" ? "USDCx" : "CC";
  const defaultToAsset = network === "testnet" ? "EDELx" : "USDCx";

  return (
    <div className="swaps-shell">
      <header className="swaps-header">
        <div className="swaps-header-inner">
          <div className="swaps-header-left">
            <a className="swaps-brand" href="/" aria-label="Edel Swaps home">
              <span className="swaps-brand-mark">
                <EdelBrandMark size={24} />
              </span>
              <span className="swaps-brand-wordmark">Edel</span>
              <span className="swaps-brand-pill">Swaps</span>
            </a>

            <nav className="swaps-nav" aria-label="Edel navigation">
              <a
                className="swaps-nav-link"
                href="https://markets.edel.finance"
                target="_blank"
                rel="noopener noreferrer"
              >
                Markets
              </a>
              <a
                className="swaps-nav-link"
                href="https://business.edel.finance"
                target="_blank"
                rel="noopener noreferrer"
              >
                Business
              </a>
              <a
                className="swaps-nav-link"
                href="https://docs.edel.finance"
                target="_blank"
                rel="noopener noreferrer"
              >
                Docs
              </a>
            </nav>
          </div>

          <div className="swaps-header-right">
            <fieldset
              className="swaps-network-switcher"
              aria-label="Network switcher"
              data-testid="network-pill"
            >
              <button
                type="button"
                className={
                  network === "mainnet"
                    ? "swaps-network-option swaps-network-option--active"
                    : "swaps-network-option"
                }
                aria-pressed={network === "mainnet"}
                data-testid="network-option-mainnet"
                onClick={() => {
                  void handleNetworkChange("mainnet");
                }}
              >
                {network === "mainnet" ? (
                  <span className="swaps-live-dot" aria-hidden="true" />
                ) : null}
                Mainnet
              </button>
              <button
                type="button"
                className={
                  network === "testnet"
                    ? "swaps-network-option swaps-network-option--active swaps-network-option--testnet"
                    : "swaps-network-option"
                }
                aria-pressed={network === "testnet"}
                data-testid="network-option-testnet"
                onClick={() => {
                  void handleNetworkChange("testnet");
                }}
              >
                {network === "testnet" ? (
                  <span className="swaps-live-dot swaps-live-dot--testnet" aria-hidden="true" />
                ) : null}
                Testnet
              </button>
            </fieldset>

            {connectedWallet ? (
              <div className="swaps-account-wrap" ref={accountMenuRef}>
                <div className="swaps-account-pill" data-testid="navbar-account-pill">
                  <button
                    type="button"
                    className="swaps-account-trigger"
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setAccountMenuOpen((open) => !open)}
                  >
                    <img
                      src={resolveAdapterIcon(connectedWallet.adapter)}
                      alt={connectedWallet.adapter.name}
                      className="swaps-account-icon"
                    />
                    <span className="swaps-live-dot" aria-hidden="true" />
                    <span>{formatPartyId(connectedWallet.partyId)}</span>
                  </button>
                  <button
                    type="button"
                    className="swaps-account-disconnect-x"
                    aria-label="Disconnect wallet"
                    title="Disconnect wallet"
                    onClick={() => {
                      void handleNavbarDisconnect();
                    }}
                  >
                    &times;
                  </button>
                </div>

                {accountMenuOpen ? (
                  <div className="swaps-account-dropdown" role="menu">
                    <div className="swaps-dropdown-meta">
                      <div className="swaps-dropdown-wallet-label">
                        <span className="swaps-live-dot" aria-hidden="true" />
                        <span>{connectedWallet.adapter.name}</span>
                      </div>
                      <div className="swaps-dropdown-party">{connectedWallet.partyId}</div>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      className="swaps-dropdown-item"
                      onClick={() => {
                        void handleCopyPartyId();
                      }}
                    >
                      <span>{copiedPartyId ? "Copied Party ID" : "Copy Party ID"}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="swaps-dropdown-item swaps-dropdown-item--danger"
                      onClick={() => {
                        void handleNavbarDisconnect();
                      }}
                    >
                      <span>Disconnect</span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                className="swaps-connect-btn"
                data-testid="navbar-connect-wallet"
                onClick={() => {
                  setWalletError(null);
                  setWalletModalOpen(true);
                }}
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="swaps-main">
        <div className="swaps-widget-stage">
          <EdelSwapWidget
            key={`${network}-${widgetResetKey}`}
            businessId={businessId}
            network={network}
            theme="dark"
            defaultFromAsset={defaultFromAsset}
            defaultToAsset={defaultToAsset}
            walletAdapter={connectedWallet?.adapter}
            walletAdapters={syncedAdapters}
            connectedPartyId={connectedWallet?.partyId}
            onWalletConnect={handleWidgetWalletConnect}
            onWalletDisconnect={handleWidgetWalletDisconnect}
            client={client}
          />
        </div>
      </main>

      <footer className="swaps-footer">
        <div className="swaps-footer-inner">
          <span>Edel Finance &middot; Canton Network &middot; Powered by Edel Spot</span>
          <div className="swaps-footer-links">
            <a
              className="swaps-footer-link"
              href="https://playground.edel.finance"
              target="_blank"
              rel="noopener noreferrer"
            >
              Playground
            </a>
            <a
              className="swaps-footer-link"
              href="https://docs.edel.finance"
              target="_blank"
              rel="noopener noreferrer"
            >
              Docs
            </a>
          </div>
        </div>
      </footer>

      {walletModalOpen ? (
        <div className="swaps-modal-backdrop">
          <button
            type="button"
            className="swaps-modal-scrim"
            aria-label="Close wallet modal backdrop"
            tabIndex={-1}
            disabled={Boolean(connectingName)}
            onClick={() => {
              setWalletModalOpen(false);
              setWalletError(null);
            }}
          />
          <div
            className="swaps-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="swaps-wallet-modal-title"
          >
            <div className="swaps-modal-header">
              <h2 id="swaps-wallet-modal-title" className="swaps-modal-title">
                Connect Wallet
              </h2>
              <button
                type="button"
                className="swaps-modal-close"
                aria-label="Close wallet modal"
                disabled={Boolean(connectingName)}
                onClick={() => {
                  setWalletModalOpen(false);
                  setWalletError(null);
                }}
              >
                &times;
              </button>
            </div>
            <p className="swaps-modal-subtitle">
              Choose a Canton Network wallet to sign swaps on Edel.
            </p>

            <div className="swaps-wallet-list">
              {syncedAdapters.map((adapter) => {
                const isConnecting = connectingName === adapter.name;
                return (
                  <button
                    key={adapter.name}
                    type="button"
                    className="swaps-wallet-option"
                    disabled={Boolean(connectingName)}
                    onClick={() => {
                      void handleNavbarConnect(adapter);
                    }}
                  >
                    <span className="swaps-wallet-option-left">
                      <img
                        src={resolveAdapterIcon(adapter)}
                        alt={adapter.name}
                        className="swaps-wallet-logo"
                      />
                      <span className="swaps-wallet-text">
                        <span className="swaps-wallet-name">{adapter.name}</span>
                        {adapter.subtitle ? (
                          <span className="swaps-wallet-desc">{adapter.subtitle}</span>
                        ) : null}
                      </span>
                    </span>
                    <span className="swaps-wallet-action">
                      {isConnecting ? "Connecting..." : "Connect"}
                    </span>
                  </button>
                );
              })}
            </div>

            {walletError ? (
              <div className="swaps-modal-error" role="alert">
                <div>{walletError.message}</div>
                {walletError.installUrl ? (
                  <a
                    className="swaps-modal-install-link"
                    href={walletError.installUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {walletError.installLabel ?? "Install Wallet"} &rarr;
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
