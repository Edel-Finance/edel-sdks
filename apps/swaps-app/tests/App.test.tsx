import type { EdelClient } from "@edel-finance/sdk";
import {
  formatPartyId,
  LOOP_WALLET_LOGO_DATA_URI,
  SUPA_WALLET_LOGO_DATA_URI,
  SupaWalletNotFoundError,
  type SwapWidgetWalletAdapter,
} from "@edel-finance/swap-widget";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../src/App.js";
import { resolveNetworkFromSearch } from "../src/network.js";

const SAMPLE_PARTY_ID = "79f7230a1234567890abcdef1234567890abcdef1234567890abcdef1257d5e8";

function createMockClient(): EdelClient {
  return {
    getSwapPairs: vi.fn().mockResolvedValue([
      {
        fromAsset: "CC",
        toAsset: "USDCx",
        marketSymbol: "CC/USDCx",
        minAmount: "1",
        maxAmount: "100000",
        lotSize: "0.01",
      },
      {
        fromAsset: "USDCx",
        toAsset: "CC",
        marketSymbol: "CC/USDCx",
        minAmount: "1",
        maxAmount: "100000",
        lotSize: "0.01",
      },
    ]),
    getMarkets: vi.fn().mockResolvedValue([]),
    getSwapQuote: vi.fn().mockResolvedValue({
      quoteId: "q-1",
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "10",
      toAmount: "25.0000",
      rate: "2.5000",
      minReceived: "24.7500",
      minAmountOutAtoms: "2475000000",
      maxSlippageBps: 100,
      priceImpactBps: 12,
      estimatedSeconds: 8,
      fees: {
        edelRfqFeeAmount: "0.0625",
        edelRfqFeeBps: 25,
        networkFeeAmount: "0.02",
        networkFeeAsset: "CC",
        integratorFeeAmount: "0.0000",
        integratorFeeBps: 0,
      },
      quotedAtEpochMs: Date.now(),
      expiresAtEpochMs: Date.now() + 20_000,
      ttlSeconds: 20,
    }),
  } as unknown as EdelClient;
}

function createMockAdapters(options?: {
  supaPartyId?: string;
  loopPartyId?: string;
  supaError?: Error;
}) {
  const supaDisconnect = vi.fn().mockResolvedValue(undefined);
  const supaGetBalances = vi.fn().mockResolvedValue({ CC: "125.5", USDCx: "420.0" });
  const supaAdapter: SwapWidgetWalletAdapter = {
    name: "Supa Wallet",
    subtitle: "Canton & Multi-Chain",
    icon: SUPA_WALLET_LOGO_DATA_URI,
    connect: options?.supaError
      ? vi.fn().mockRejectedValue(options.supaError)
      : vi.fn().mockResolvedValue({ partyId: options?.supaPartyId ?? SAMPLE_PARTY_ID }),
    disconnect: supaDisconnect,
    getBalances: supaGetBalances,
  };

  const loopDisconnect = vi.fn().mockResolvedValue(undefined);
  const loopGetBalances = vi.fn().mockResolvedValue({ CC: "50", USDCx: "100" });
  const loopAdapter: SwapWidgetWalletAdapter = {
    name: "Loop",
    subtitle: "Five North Canton Wallet",
    icon: LOOP_WALLET_LOGO_DATA_URI,
    connect: vi
      .fn()
      .mockResolvedValue({ partyId: options?.loopPartyId ?? "loop::1220abcdef1234567890" }),
    disconnect: loopDisconnect,
    getBalances: loopGetBalances,
  };

  return {
    adapters: [supaAdapter, loopAdapter] as const,
    supaAdapter,
    loopAdapter,
    supaDisconnect,
    supaGetBalances,
    loopDisconnect,
  };
}

describe("resolveNetworkFromSearch", () => {
  it("defaults to mainnet when no query parameter is set", () => {
    expect(resolveNetworkFromSearch("")).toBe("mainnet");
    expect(resolveNetworkFromSearch("?foo=bar")).toBe("mainnet");
  });

  it("resolves testnet from ?network=testnet", () => {
    expect(resolveNetworkFromSearch("?network=testnet")).toBe("testnet");
    expect(resolveNetworkFromSearch("?network=TESTNET")).toBe("testnet");
  });
});

describe("Edel Swaps standalone app", () => {
  it("renders navbar, network pill, top-right Connect Wallet button, centered EdelSwapWidget, and footer", () => {
    const { adapters } = createMockAdapters();
    render(<App initialNetwork="mainnet" walletAdapters={adapters} client={createMockClient()} />);

    expect(screen.getByText("Edel")).toBeInTheDocument();
    expect(screen.getByText("Swaps")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Markets" })).toHaveAttribute(
      "href",
      "https://markets.edel.finance",
    );
    expect(screen.getByRole("link", { name: "Business" })).toHaveAttribute(
      "href",
      "https://business.edel.finance",
    );
    expect(screen.getByTestId("network-pill")).toHaveTextContent("Mainnet");
    expect(screen.getByTestId("navbar-connect-wallet")).toHaveTextContent("Connect Wallet");

    // Centered <EdelSwapWidget /> root is mounted
    expect(document.querySelector(".edel-sw-root")).toBeInTheDocument();

    // Minimal footer
    expect(
      screen.getByText(/Edel Finance .* Canton Network .* Powered by Edel Spot/),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Playground" })).toHaveAttribute(
      "href",
      "https://playground.edel.finance",
    );
  });

  it("displays Testnet pill when initialNetwork is testnet", () => {
    const { adapters } = createMockAdapters();
    render(<App initialNetwork="testnet" walletAdapters={adapters} client={createMockClient()} />);

    expect(screen.getByTestId("network-pill")).toHaveTextContent("Testnet");
  });

  it("opens wallet modal with Supa Wallet and Loop logos, connects, syncs with widget, and disconnects", async () => {
    const { adapters, supaDisconnect, supaGetBalances } = createMockAdapters();
    render(<App initialNetwork="mainnet" walletAdapters={adapters} client={createMockClient()} />);

    fireEvent.click(screen.getByTestId("navbar-connect-wallet"));

    const dialog = screen.getByRole("dialog", { name: "Connect Wallet" });
    expect(dialog).toBeInTheDocument();

    const supaLogo = within(dialog).getByAltText("Supa Wallet");
    expect(supaLogo).toHaveAttribute("src", SUPA_WALLET_LOGO_DATA_URI);

    const loopLogo = within(dialog).getByAltText("Loop");
    expect(loopLogo).toHaveAttribute("src", LOOP_WALLET_LOGO_DATA_URI);

    // Connect with Supa Wallet
    fireEvent.click(within(dialog).getByRole("button", { name: /Supa Wallet/i }));

    const truncated = formatPartyId(SAMPLE_PARTY_ID);
    await waitFor(() => {
      expect(screen.getByTestId("navbar-account-pill")).toHaveTextContent(truncated);
    });

    // Modal closes on connect
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Synced widget receives connectedPartyId, renders its own disconnect control, and fetches balances
    await waitFor(() => {
      expect(supaGetBalances).toHaveBeenCalled();
    });
    expect(screen.getByTestId("wallet-disconnect-btn")).toBeInTheDocument();

    // Disconnect via the top-right × button
    const navbarPill = screen.getByTestId("navbar-account-pill");
    fireEvent.click(within(navbarPill).getByRole("button", { name: "Disconnect wallet" }));

    await waitFor(() => {
      expect(screen.getByTestId("navbar-connect-wallet")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("wallet-disconnect-btn")).not.toBeInTheDocument();
    expect(supaDisconnect).toHaveBeenCalledTimes(1);
  });

  it("shows install link in modal when Supa Wallet is not detected", async () => {
    const { adapters } = createMockAdapters({
      supaError: new SupaWalletNotFoundError(),
    });
    render(<App initialNetwork="mainnet" walletAdapters={adapters} client={createMockClient()} />);

    fireEvent.click(screen.getByTestId("navbar-connect-wallet"));
    const dialog = screen.getByRole("dialog", { name: "Connect Wallet" });
    fireEvent.click(within(dialog).getByRole("button", { name: /Supa Wallet/i }));

    await waitFor(() => {
      expect(within(dialog).getByRole("alert")).toHaveTextContent(/Supa Wallet not detected/i);
    });
    expect(within(dialog).getByRole("link", { name: /Install Supa Wallet/i })).toHaveAttribute(
      "href",
      "https://supanova.app",
    );
  });

  it("syncs navbar pill when user connects via Loop from the modal and disconnects via dropdown", async () => {
    const loopPartyId = "loop_party::1220abcdef1234567890abcdef1234567890";
    const { adapters, loopDisconnect } = createMockAdapters({ loopPartyId });
    render(<App initialNetwork="mainnet" walletAdapters={adapters} client={createMockClient()} />);

    fireEvent.click(screen.getByTestId("navbar-connect-wallet"));
    const dialog = screen.getByRole("dialog", { name: "Connect Wallet" });
    fireEvent.click(within(dialog).getByRole("button", { name: /Loop/i }));

    const truncated = formatPartyId(loopPartyId);
    await waitFor(() => {
      expect(screen.getByTestId("navbar-account-pill")).toHaveTextContent(truncated);
    });

    // Open dropdown menu and disconnect
    const accountPill = screen.getByTestId("navbar-account-pill");
    fireEvent.click(within(accountPill).getByText(truncated));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Copy Party ID" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("menuitem", { name: "Disconnect" }));

    await waitFor(() => {
      expect(screen.getByTestId("navbar-connect-wallet")).toBeInTheDocument();
    });
    expect(loopDisconnect).toHaveBeenCalledTimes(1);
  });

  it("updates the top-right navbar pill when connecting inside EdelSwapWidget and clears both on navbar disconnect", async () => {
    const { adapters, supaDisconnect } = createMockAdapters();
    render(<App initialNetwork="mainnet" walletAdapters={adapters} client={createMockClient()} />);

    const widgetRoot = document.querySelector(".edel-sw-root") as HTMLElement;
    expect(widgetRoot).toBeInTheDocument();

    // Click the widget's inline Connect Wallet button
    const widgetConnectBtn = within(widgetRoot).getByRole("button", { name: /Connect Wallet/i });
    fireEvent.click(widgetConnectBtn);

    // Choose Supa Wallet inside the widget sheet
    const supaBtn = within(widgetRoot).getByRole("button", { name: /Supa Wallet/i });
    fireEvent.click(supaBtn);

    const truncated = formatPartyId(SAMPLE_PARTY_ID);
    await waitFor(() => {
      expect(screen.getByTestId("navbar-account-pill")).toHaveTextContent(truncated);
    });

    // Disconnect from the navbar and confirm both navbar and widget disconnect
    const navbarPill = screen.getByTestId("navbar-account-pill");
    fireEvent.click(within(navbarPill).getByRole("button", { name: "Disconnect wallet" }));

    await waitFor(() => {
      expect(screen.getByTestId("navbar-connect-wallet")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("wallet-disconnect-btn")).not.toBeInTheDocument();
    expect(supaDisconnect).toHaveBeenCalledTimes(1);
  });
});
