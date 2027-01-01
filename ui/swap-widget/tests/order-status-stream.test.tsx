import { expect, test } from "bun:test";
import { EdelClient, type SwapOrder, swapOrderId } from "@edel-finance/sdk";
import { act } from "react";
import { useOrderStatus } from "../src/guided/useOrderStatus";
import { makeOrder, setupHappyDom } from "./swapFixtures";

class FakeSocket {
  static readonly OPEN = 1;
  static last: FakeSocket;
  readyState = FakeSocket.OPEN;
  readonly sent: Record<string, unknown>[] = [];
  private readonly listeners = new Map<string, (event: { data?: string }) => void>();

  constructor() {
    FakeSocket.last = this;
  }
  addEventListener(type: string, listener: (event: { data?: string }) => void) {
    this.listeners.set(type, listener);
  }
  send(data: string) {
    this.sent.push(JSON.parse(data));
  }
  close() {}
  emit(type: string, data?: unknown) {
    this.listeners.get(type)?.({ data: JSON.stringify(data) });
  }
}

function Status(props: { client: EdelClient; order: SwapOrder; load: () => Promise<SwapOrder> }) {
  const { client, order, load } = props;
  const shown = useOrderStatus(client, swapOrderId(order), order, load, "submitted");
  return <output>{shown.order?.status}</output>;
}

test("a frame of the contract moves the swap on the screen, through the real client", async () => {
  const dom = setupHappyDom();
  const order = makeOrder();
  const id = swapOrderId(order);
  const client = new EdelClient({
    network: "testnet",
    webSocketImpl: FakeSocket as unknown as typeof WebSocket,
  });
  const load = async () => order;
  const shown = () => dom.container.querySelector("output")?.textContent;

  await act(async () => dom.root.render(<Status client={client} order={order} load={load} />));
  const socket = FakeSocket.last;
  await act(async () => socket.emit("open"));
  expect(socket.sent).toMatchObject([{ channel: "swap.order", marketId: id }]);
  expect(shown()).toBe("awaiting_lock");

  const frame = (swapId: string) => ({
    version: "realtime-stream/v1",
    type: "data",
    channel: "swap.order",
    marketId: swapId,
    payload: {
      swapId,
      quoteId: order.quoteId,
      pairId: "QQQe/USDCx",
      status: "settled",
      updatedAtEpochMs: order.updatedAtEpochMs + 1,
    },
  });
  await act(async () => socket.emit("message", frame("swap_of_someone_else")));
  expect(shown()).toBe("awaiting_lock");
  await act(async () => socket.emit("message", frame(id)));
  expect(shown()).toBe("settled");

  await dom.cleanup();
});
