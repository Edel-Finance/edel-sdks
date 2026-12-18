import type { EdelClient, PrepareSwapPreapprovalRequest } from "@edel-finance/sdk";
import type { SwapWidgetInstrumentId, SwapWidgetWalletAdapter } from "./wallet.js";

/** Keep the approved recipient and instrument bound to the request in either layout. */
export async function submitPreapproval(
  client: EdelClient,
  adapter: SwapWidgetWalletAdapter,
  request: PrepareSwapPreapprovalRequest,
  instrumentId?: SwapWidgetInstrumentId | null,
  stillConnected?: () => boolean,
) {
  const { asset, partyId } = request;
  const options = {
    preapproval: { asset, instrumentId: instrumentId ?? undefined },
    requestLabel: `Enable ${asset} Pre-approval`,
    message: `Approve receiving ${asset} directly from Edel Swaps`,
  };
  let submitted = false;
  let instructions: string | undefined;
  const prepare = async () => {
    const setup = await client.prepareSwapPreapproval(request);
    if (
      stillConnected?.() === false ||
      setup.transactionPayload?.actAs?.some((party) => party !== partyId) ||
      (setup.partyId && setup.partyId !== partyId) ||
      (setup.asset && setup.asset !== asset)
    )
      throw Error("Approval does not match this account and asset.");
    if (setup.alreadyActive || setup.alreadyPreapproved) return;
    if (!setup.supported || !setup.transactionPayload) {
      instructions =
        setup.instructions?.trim() ||
        `Pre-approval for ${asset} must be enabled manually in your Canton wallet.`;
      return;
    }
    submitted = true;
    return setup.transactionPayload;
  };
  if (adapter.submitPreparedTransaction) {
    await adapter.submitPreparedTransaction(prepare, options);
  } else if (adapter.submitTransaction) {
    const payload = await prepare();
    if (payload) await adapter.submitTransaction(payload, options);
  } else {
    instructions = "Enable incoming transfers in your wallet, then check again.";
  }
  return { submitted, instructions };
}
