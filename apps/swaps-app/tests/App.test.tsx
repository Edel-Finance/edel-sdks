import type { EdelClient } from "@edel-finance/sdk";
import {
  formatPartyId,
  LOOP_WALLET_LOGO_DATA_URI,
  SUPA_WALLET_LOGO_DATA_URI,
  SupaWalletNotFoundError,
  type SwapWidgetWalletAdapter,
} from "@edel-finance/swap-widget";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App.js";
import { buildNetworkUrl, resolveNetworkFromSearch } from "../src/network.js";
import {
  createEdelTestWalletAdapter,
  EDEL_TEST_WALLET_LOGO_DATA_URI,
  TESTNET_API_BASE_URL,
  TESTNET_INTEGRATOR_ID,
  TESTNET_WALLET_PARTY_ID_STORAGE_KEY,
} from "../src/testWalletAdapter.js";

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
      {
        fromAsset: "CC",
        toAsset: "USD.E",
        marketSymbol: "CC/USD.E",
        minAmount: "1",
        maxAmount: "100000",
        lotSize: "0.01",
      },
      {
        fromAsset: "USD.E",
        toAsset: "CC",
        marketSymbol: "CC/USD.E",
        minAmount: "1",
        maxAmount: "100000",
        lotSize: "0.01",
      },
    ]),
    getMarkets: vi.fn().mockResolvedValue([]),
    getSwapQuote: vi
      .fn()
      .mockImplementation(async (params?: { fromAsset?: string; toAsset?: string }) => ({
        quoteId: "q-1",
        fromAsset: params?.fromAsset ?? "CC",
        toAsset: params?.toAsset ?? "USDCx",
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
      })),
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

afterEach(() => {
  vi.unstubAllGlobals();
  window.localStorage.removeItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY);
  window.history.replaceState(null, "", "/");
});

describe("resolveNetworkFromSearch & buildNetworkUrl", () => {
  it("defaults to mainnet when no query parameter is set", () => {
    expect(resolveNetworkFromSearch("")).toBe("mainnet");
    expect(resolveNetworkFromSearch("?foo=bar")).toBe("mainnet");
  });

  it("resolves testnet from ?network=testnet", () => {
    expect(resolveNetworkFromSearch("?network=testnet")).toBe("testnet");
    expect(resolveNetworkFromSearch("?network=TESTNET")).toBe("testnet");
  });

  it("builds URLs with ?network=testnet and removes it for mainnet", () => {
    expect(buildNetworkUrl("https://swaps.edel.finance/", "testnet")).toBe("/?network=testnet");
    expect(buildNetworkUrl("https://swaps.edel.finance/?foo=1#swap", "testnet")).toBe(
      "/?foo=1&network=testnet#swap",
    );
    expect(buildNetworkUrl("https://swaps.edel.finance/?network=testnet&foo=1", "mainnet")).toBe(
      "/?foo=1",
    );
    expect(buildNetworkUrl("https://swaps.edel.finance/?network=testnet", "mainnet")).toBe("/");
  });
});

describe("createEdelTestWalletAdapter", () => {
  it("connects, persists partyId, returns real balances, signs transfers, submits transactions, and clears storage on disconnect", async () => {
    const testPartyId = "edel-testnet-faucet::1220abcdef0123456789abcdef0123456789";
    const receiverPartyId = "edel-swap-vault::1220fedcba9876543210fedcba9876543210";
    const expiresAtEpochMs = 1_900_000_000_000;

    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            partyId: testPartyId,
            balances: { CC: "500.0", USDCx: "1000.0" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            partyId: testPartyId,
            balances: { CC: "490.0", USDCx: "1025.0" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            contractIds: ["00alloc-contract-1"],
            expiresAtEpochMs,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            updateId: "upd-preapproval-1",
            completionOffset: 42,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    const adapter = createEdelTestWalletAdapter({ fetchImpl: mockFetch });
    expect(adapter.name).toBe("Edel Test Wallet");
    expect(adapter.subtitle).toBe("TestNet Validator Faucet");
    expect(adapter.icon).toBe(EDEL_TEST_WALLET_LOGO_DATA_URI);

    const account = await adapter.connect();
    expect(account).toEqual({ partyId: testPartyId });
    expect(window.localStorage.getItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY)).toBe(testPartyId);
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      `${TESTNET_API_BASE_URL}/v2/test-wallet/session`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ integratorId: TESTNET_INTEGRATOR_ID }),
      }),
    );

    const balances = await adapter.getBalances?.();
    expect(balances).toEqual({ CC: "490.0", USDCx: "1025.0" });
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      `${TESTNET_API_BASE_URL}/v2/test-wallet/session`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          integratorId: TESTNET_INTEGRATOR_ID,
          partyId: testPartyId,
        }),
      }),
    );

    const signed = await adapter.signAllocation?.({
      swapId: "swap-test-123",
      quoteId: "q-1",
      fromAsset: "CC",
      fromAmount: "10",
      amountDecimal: "10.00",
      toAsset: "USDCx",
      minReceived: "24.75",
      receiverPartyId,
      expiresAtEpochMs,
    });
    expect(signed).toEqual({
      contractIds: ["00alloc-contract-1"],
      expiresAtEpochMs,
    });
    expect(mockFetch).toHaveBeenNthCalledWith(
      3,
      `${TESTNET_API_BASE_URL}/v2/test-wallet/transfer`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          partyId: testPartyId,
          receiverPartyId,
          asset: "CC",
          amountDecimal: "10.00",
          executeBeforeIso: new Date(expiresAtEpochMs).toISOString(),
          memo: "edel-swap:swap-test-123",
          integratorId: TESTNET_INTEGRATOR_ID,
        }),
      }),
    );

    const txResult = await adapter.submitTransaction?.({
      commands: [{ CreateCommand: { templateId: "TransferPreapproval" } }],
      disclosedContracts: [{ contractId: "00disclosed-1" }],
      synchronizerId: "global-domain::1220sync",
    });
    expect(txResult).toEqual({
      updateId: "upd-preapproval-1",
      completionOffset: 42,
    });
    expect(mockFetch).toHaveBeenNthCalledWith(
      4,
      `${TESTNET_API_BASE_URL}/v2/test-wallet/submit-transaction`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          partyId: testPartyId,
          commands: [{ CreateCommand: { templateId: "TransferPreapproval" } }],
          disclosedContracts: [{ contractId: "00disclosed-1" }],
          synchronizerId: "global-domain::1220sync",
          integratorId: TESTNET_INTEGRATOR_ID,
        }),
      }),
    );

    await adapter.disconnect?.();
    expect(window.localStorage.getItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY)).toBeNull();
  });

  it("reuses persisted partyId from localStorage across page reloads", async () => {
    const persistedPartyId = "edel-persisted::122011223344556677889900aabbccddeeff";
    window.localStorage.setItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY, persistedPartyId);

    const mockFetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          partyId: persistedPartyId,
          balances: { USDCx: "250.0" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const adapter = createEdelTestWalletAdapter({ fetchImpl: mockFetch });
    const account = await adapter.connect();

    expect(account).toEqual({ partyId: persistedPartyId });
    expect(mockFetch).toHaveBeenCalledWith(
      `${TESTNET_API_BASE_URL}/v2/test-wallet/session`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          integratorId: TESTNET_INTEGRATOR_ID,
          partyId: persistedPartyId,
        }),
      }),
    );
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

  it("toggles between Mainnet and Testnet, updates URL and businessId, disconnects wallet, and gates Edel Test Wallet to Testnet only", async () => {
    const client = createMockClient();
    const { adapters, supaDisconnect } = createMockAdapters();
    render(<App initialNetwork="mainnet" walletAdapters={adapters} client={client} />);

    // Starts on Mainnet: Mainnet option active, Edel Test Wallet NOT shown
    expect(screen.getByTestId("network-option-mainnet")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("network-option-testnet")).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(screen.getByTestId("navbar-connect-wallet"));
    let dialog = screen.getByRole("dialog", { name: "Connect Wallet" });
    expect(within(dialog).getByRole("button", { name: /Supa Wallet/i })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /Loop/i })).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: /Edel Test Wallet/i }),
    ).not.toBeInTheDocument();

    // Connect Supa Wallet on Mainnet so we verify network switch disconnects it
    fireEvent.click(within(dialog).getByRole("button", { name: /Supa Wallet/i }));
    await waitFor(() => {
      expect(screen.getByTestId("navbar-account-pill")).toBeInTheDocument();
    });

    // Trigger a quote on Mainnet to verify businessId="edel-internal" and toAsset="USDCx"
    const fromInput = document.querySelector<HTMLInputElement>("input[inputmode='decimal']");
    expect(fromInput).not.toBeNull();
    if (fromInput) {
      fireEvent.change(fromInput, { target: { value: "10" } });
    }
    await waitFor(() => {
      expect(client.getSwapQuote).toHaveBeenCalledWith(
        expect.objectContaining({
          businessId: "edel-internal",
          fromAsset: "CC",
          toAsset: "USDCx",
        }),
      );
    });

    // Switch to Testnet via 1-click navbar toggle
    fireEvent.click(screen.getByTestId("network-option-testnet"));

    await waitFor(() => {
      expect(screen.getByTestId("network-option-testnet")).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByTestId("navbar-connect-wallet")).toBeInTheDocument();
    });
    expect(window.location.search).toBe("?network=testnet");
    expect(supaDisconnect).toHaveBeenCalledTimes(1);

    // Trigger a quote on Testnet to verify businessId="edel-testnet" and defaultToAsset="USD.E"
    const testnetInput = document.querySelector<HTMLInputElement>("input[inputmode='decimal']");
    expect(testnetInput).not.toBeNull();
    if (testnetInput) {
      fireEvent.change(testnetInput, { target: { value: "10" } });
    }
    await waitFor(() => {
      expect(client.getSwapQuote).toHaveBeenCalledWith(
        expect.objectContaining({
          businessId: "edel-testnet",
          fromAsset: "USDCx",
          toAsset: "EDELx",
        }),
      );
    });

    // Open Connect Wallet modal on Testnet: shows Supa Wallet, Loop, AND Edel Test Wallet
    fireEvent.click(screen.getByTestId("navbar-connect-wallet"));
    dialog = screen.getByRole("dialog", { name: "Connect Wallet" });
    expect(within(dialog).getByRole("button", { name: /Supa Wallet/i })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /Loop/i })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /Edel Test Wallet/i })).toBeInTheDocument();
    expect(within(dialog).getByText("TestNet Validator Faucet")).toBeInTheDocument();

    // Switch back to Mainnet: removes ?network query param and hides Edel Test Wallet again
    fireEvent.click(screen.getByTestId("network-option-mainnet"));
    await waitFor(() => {
      expect(screen.getByTestId("network-option-mainnet")).toHaveAttribute("aria-pressed", "true");
    });
    expect(window.location.search).toBe("");

    fireEvent.click(screen.getByTestId("navbar-connect-wallet"));
    dialog = screen.getByRole("dialog", { name: "Connect Wallet" });
    expect(
      within(dialog).queryByRole("button", { name: /Edel Test Wallet/i }),
    ).not.toBeInTheDocument();
  });

  it("connects Edel Test Wallet on Testnet via /v2/test-wallet/session and syncs navbar pill + widget", async () => {
    const faucetPartyId = "edel-faucet::122099887766554433221100ffeeddccbbaa";
    const fetchSpy = vi.fn().mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            partyId: faucetPartyId,
            balances: { CC: "250.5", USDCx: "1000.0" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    );
    vi.stubGlobal("fetch", fetchSpy);

    const { adapters } = createMockAdapters();
    render(<App initialNetwork="testnet" walletAdapters={adapters} client={createMockClient()} />);

    fireEvent.click(screen.getByTestId("navbar-connect-wallet"));
    const dialog = screen.getByRole("dialog", { name: "Connect Wallet" });
    fireEvent.click(within(dialog).getByRole("button", { name: /Edel Test Wallet/i }));

    const truncated = formatPartyId(faucetPartyId);
    await waitFor(() => {
      expect(screen.getByTestId("navbar-account-pill")).toHaveTextContent(truncated);
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      `${TESTNET_API_BASE_URL}/v2/test-wallet/session`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ integratorId: TESTNET_INTEGRATOR_ID }),
      }),
    );

    // Widget receives synced connectedPartyId and renders its disconnect control
    await waitFor(() => {
      expect(screen.getByTestId("wallet-disconnect-btn")).toBeInTheDocument();
    });
  });
});
