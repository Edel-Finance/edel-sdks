import { afterEach, expect, test } from "bun:test";
import {
  type CantonSwapFunding,
  cantonSwapBalances,
  prepareCantonSwapTransfer,
  readCantonHoldings,
  swapSigningWasRefused,
} from "../src/index.js";

const instrumentId = { admin: "issuer", id: "USDCx" };
const instrument = {
  symbol: "USDCx",
  instrumentId,
  registry: "https://registry.test/v0/registrars/issuer",
};
const holding = { owner: "sender", contractId: "one", amount: "2.01", instrumentId };
const funding: CantonSwapFunding = {
  sender: "sender",
  receiver: "escrow",
  amount: "2.0100000001",
  memo: "order",
  expiresAtEpochMs: Date.now() + 60000,
  instrument,
  synchronizerId: "sync",
  holdings: [holding, { ...holding, contractId: "two", amount: "0.0000000001" }],
};
const original = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = original;
});
const row = (contractId: string, extra: Record<string, unknown> = {}) => ({
  contractEntry: {
    JsActiveContract: {
      synchronizerId: "sync",
      createdEvent: {
        contractId,
        interfaceViews: [
          {
            interfaceId: "pkg:Splice.Api.Token.HoldingV1:Holding",
            viewValue: { ...holding, ...extra },
          },
        ],
      },
    },
  },
});
const disclosure = {
  contractId: "factory",
  templateId: "factory-type",
  createdEventBlob: "encoded",
  synchronizerId: "sync",
};
const factory = {
  factoryId: "factory",
  choiceContext: {
    choiceContextData: { values: { test: "context" } },
    disclosedContracts: [disclosure],
  },
};

test("reads only the selected party at ledger end and totals exact unlocked balances by issuer", async () => {
  const rows = await readCantonHoldings(async (request) => {
    if (request.resource === "/v2/state/ledger-end") return { offset: 531 };
    expect(request).toMatchObject({
      requestMethod: "post",
      resource: "/v2/state/active-contracts",
      body: { activeAtOffset: 531 },
    });
    const format = request.body?.eventFormat as { filtersByParty: object };
    expect(Object.keys(format.filtersByParty)).toEqual(["sender"]);
    expect(JSON.stringify(format)).toContain("HoldingV1:Holding");
    return {
      result: [
        row("one"),
        row("one"),
        row("two", { amount: "0.0000000001" }),
        row("locked", { lock: {} }),
        row("other", { owner: "other" }),
        row("lookalike", { instrumentId: { admin: "fake", id: "USDCx" } }),
        row("zero", { amount: "0" }),
        { contractEntry: { JsIncompleteAssigned: {} } },
      ],
    };
  }, "sender");
  expect(rows.map((h) => h.contractId)).toEqual(["one", "two", "lookalike"]);
  expect(cantonSwapBalances(rows, [instrument])).toEqual({ USDCx: "2.0100000001" });
  expect(cantonSwapBalances([], [instrument])).toEqual({});
});
test("distinguishes unavailable snapshots and malformed amounts from an empty wallet", async () => {
  for (const rows of [
    null,
    {},
    [{}],
    [row("one", { amount: "1.00000000001" })],
    [row("one", { amount: "1e-8" })],
    [row("one", { instrumentId: {} })],
    [{ contractEntry: { JsActiveContract: { createdEvent: {} } } }],
  ]) {
    await expect(
      readCantonHoldings(
        async (r) => (r.requestMethod === "get" ? { offset: 10 } : rows),
        "sender",
      ),
    ).rejects.toThrow();
  }
  await expect(readCantonHoldings(async () => ({ offset: -1 }), "sender")).rejects.toThrow(
    "offset",
  );
});
test("binds the escrow transfer to the exact terms and registry disclosures without sending wallet credentials", async () => {
  globalThis.fetch = (async (url, init) => {
    expect(String(url)).toBe(
      `${instrument.registry}/registry/transfer-instruction/v1/transfer-factory`,
    );
    expect(init).toMatchObject({ method: "POST", credentials: "omit", redirect: "error" });
    expect(init?.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(String(init?.body)).choiceArguments.transfer).toEqual({
      sender: "sender",
      receiver: "escrow",
      amount: funding.amount,
      instrumentId,
      inputHoldingCids: ["one", "two"],
      meta: { values: { "splice.lfdecentralizedtrust.org/reason": "order" } },
      executeBefore: new Date(funding.expiresAtEpochMs).toISOString(),
      requestedAt: expect.any(String),
    });
    return Response.json(factory);
  }) as typeof fetch;
  const result = await prepareCantonSwapTransfer({
    ...funding,
    holdings: [...funding.holdings, holding, { ...holding, owner: "wrong", amount: "10" }],
  });
  expect(result).toMatchObject({
    actAs: ["sender"],
    synchronizerId: "sync",
    disclosedContracts: [disclosure],
    commands: [
      {
        ExerciseCommand: {
          contractId: "factory",
          choice: "TransferFactory_Transfer",
          choiceArgument: {
            expectedAdmin: "issuer",
            extraArgs: { context: { values: { test: "context" } } },
          },
        },
      },
    ],
  });
});
test("invalid orders or missing inputs stop before registry lookup", async () => {
  let calls = 0;
  globalThis.fetch = (async () => {
    calls++;
    throw Error();
  }) as typeof fetch;
  for (const change of [
    { amount: "0" },
    { amount: "2.01000000001" },
    { expiresAtEpochMs: 0 },
    { receiver: "sender" },
    { memo: "" },
    { instrument: { ...instrument, registry: "http://not-secure.test" } },
    {
      holdings: [
        holding,
        holding,
        { ...holding, synchronizerId: "wrong" },
        { ...holding, instrumentId: { id: "other", admin: "issuer" } },
      ],
    },
  ]) {
    await expect(prepareCantonSwapTransfer({ ...funding, ...change })).rejects.toThrow();
  }
  expect(calls).toBe(0);
  expect(swapSigningWasRefused({ code: "signing_unavailable" })).toBe(true);
  expect(swapSigningWasRefused(Error("Lost response"))).toBe(false);
});
test("registry errors, absent context, invalid disclosures and wrong synchronizers cannot produce commands", async () => {
  for (const response of [
    new Response(null, { status: 503 }),
    Response.json({}),
    Response.json({ ...factory, factoryId: "" }),
    ...[[], [{}], [{ ...disclosure, synchronizerId: "wrong" }]].map((disclosedContracts) =>
      Response.json({
        ...factory,
        choiceContext: { ...factory.choiceContext, disclosedContracts },
      }),
    ),
  ]) {
    globalThis.fetch = (async () => response) as typeof fetch;
    await expect(prepareCantonSwapTransfer(funding)).rejects.toThrow();
  }
});
