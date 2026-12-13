import { type SwapOrder, swapOrderId } from "@edel-finance/sdk";
import { type ReactNode, useMemo, useRef } from "react";
import { createLoopWalletAdapter, createSupaWalletAdapter, formatPartyId } from "../wallet.js";
import { type EdelSwapWidgetProps, resolveAvailableWalletAdapters } from "../widget.js";
import { SwapFlow } from "./SwapFlow.js";
import { guidedStyles } from "./styles.js";
import type { Wallet } from "./useQuote.js";
import { useSounds } from "./useSounds.js";
import { SwapWalletSheet, useSwapWallet } from "./walletSession.js";

export function GuidedWidget(props: EdelSwapWidgetProps) {
  const { walletAdapter, connectedPartyId, onRequestConnect } = props;
  const wallet = useMemo(
    () =>
      walletAdapter && connectedPartyId
        ? { adapter: walletAdapter, partyId: connectedPartyId }
        : null,
    [walletAdapter, connectedPartyId],
  );
  if (onRequestConnect || wallet)
    return (
      <GuidedView
        options={props}
        wallet={wallet}
        connect={onRequestConnect ?? (() => {})}
        disconnect={props.onRequestDisconnect}
      />
    );
  return <ManagedWidget {...props} />;
}

function ManagedWidget(props: EdelSwapWidgetProps) {
  const {
    network = "mainnet",
    walletAdapter,
    walletAdapters,
    replaceBuiltInAdapters,
    supanovaProjectId,
    supanovaGatewayUrl,
  } = props;
  const adapters = useMemo(
    () =>
      resolveAvailableWalletAdapters({
        defaultSupaAdapter: createSupaWalletAdapter({
          network,
          projectId: supanovaProjectId,
          gatewayUrl: supanovaGatewayUrl,
        }),
        defaultLoopAdapter: createLoopWalletAdapter(),
        walletAdapter,
        walletAdapters,
        replaceBuiltInAdapters,
      }),
    [
      network,
      walletAdapter,
      walletAdapters,
      replaceBuiltInAdapters,
      supanovaProjectId,
      supanovaGatewayUrl,
    ],
  );
  const session = useSwapWallet({
    network,
    adapters,
    storageKey: `edel.widget.wallet.${props.businessId ?? props.integratorId ?? props.partnerId ?? "default"}`,
    onConnect: props.onWalletConnect,
    onDisconnect: props.onWalletDisconnect,
    onError: props.onError,
  });
  return (
    <GuidedView
      options={props}
      wallet={session.wallet}
      connect={session.requestConnect}
      restoring={session.restoring}
      disconnect={session.disconnect}
    >
      <SwapWalletSheet session={session} />
    </GuidedView>
  );
}

function GuidedView({
  options,
  wallet,
  connect,
  restoring,
  disconnect,
  children,
}: {
  children?: ReactNode;
  options: EdelSwapWidgetProps;
  wallet: Wallet | null;
  connect: () => void;
  restoring?: boolean;
  disconnect?: () => void;
}) {
  const { network = "mainnet", theme = "dark", active = true } = options;
  const playback = useSounds(active && options.sounds !== false);
  const sounds = options.sounds || playback;
  const settled = useRef(
    options.initialOrder?.status === "settled" ? swapOrderId(options.initialOrder) : undefined,
  );
  const complete = (order: SwapOrder) => {
    const id = swapOrderId(order);
    if (settled.current === id) return;
    settled.current = id;
    if (active) sounds.play("settled");
    options.onSwapComplete?.(order);
  };
  return (
    <div
      className="edel-sw-root edel-guided"
      data-theme={theme}
      data-framed={!options.frameless}
      style={options.style}
    >
      <style>{guidedStyles}</style>
      {children}
      {wallet && disconnect && (
        <div className="edel-swap-flow">
          <button
            type="button"
            className="pill"
            onClick={disconnect}
            aria-label="Disconnect wallet"
          >
            {formatPartyId(wallet.partyId)} · Disconnect
          </button>
        </div>
      )}
      <SwapFlow
        active={active}
        options={options}
        network={network}
        client={options.client}
        businessId={options.businessId ?? options.integratorId ?? options.partnerId}
        defaultFromAsset={
          options.defaultFrom ?? options.defaultFromAsset ?? options.initialQuote?.fromAsset ?? "CC"
        }
        defaultToAsset={
          options.defaultTo ?? options.defaultToAsset ?? options.initialQuote?.toAsset ?? "USDCx"
        }
        connectLabel={
          restoring
            ? "Reconnecting…"
            : (options.connectWalletLabel ?? options.connectLabel ?? "Connect Wallet")
        }
        wallet={wallet}
        logos={options.initialLogoUrls ?? {}}
        version={options.balanceRefreshTrigger ?? 0}
        connect={connect}
        onRecord={(order) => options.onOrderRecorded?.(order)}
        onComplete={complete}
        receipt={options.onViewReceipt}
        sounds={sounds}
      />
    </div>
  );
}
