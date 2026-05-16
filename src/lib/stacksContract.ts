import { openContractCall } from "@stacks/connect";
import { stringAsciiCV, ClarityValue } from "@stacks/transactions";
import {
  registryContractAddress,
  registryContractName,
  stacksNetwork,
  stacksExplorerBase,
} from "./stacksConfig";

// ─── Types ────────────────────────────────────────────────────────────────────
export type RegisterAppParams = {
  slug: string;
  name: string;
  category: string;
  website: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function getTxExplorerUrl(txId: string): string {
  return `${stacksExplorerBase}/txid/${txId}?chain=${stacksNetwork}`;
}

/** Sanitise a name into a URL-safe slug (mirrors the Admin.tsx logic). */
export function nameToSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 100);
}

// ─── Contract call ────────────────────────────────────────────────────────────
/**
 * Open the user's Stacks wallet to call `register-app` on the BTCAppHub
 * registry contract.  Calls `onFinish(txId)` on broadcast, `onCancel()` if
 * the user dismisses the wallet popup.
 */
export function registerAppOnChain(
  params: RegisterAppParams,
  onFinish: (txId: string) => void,
  onCancel: () => void
): void {
  console.log("[BTCAppHub] registerAppOnChain called", {
    contractAddress: registryContractAddress,
    contractName: registryContractName,
    network: stacksNetwork,
    params,
  });

  const args: ClarityValue[] = [
    stringAsciiCV(params.slug.slice(0, 100)),
    stringAsciiCV(params.name.slice(0, 100)),
    stringAsciiCV(params.category.slice(0, 50)),
    stringAsciiCV(params.website.slice(0, 200)),
  ];

  openContractCall({
    contractAddress: registryContractAddress,
    contractName: registryContractName,
    functionName: "register-app",
    functionArgs: args,
    network: stacksNetwork,
    onFinish: (data: { txId: string }) => {
      console.log("[BTCAppHub] register-app tx broadcast", { txId: data.txId });
      onFinish(data.txId);
    },
    onCancel: () => {
      console.log("[BTCAppHub] register-app tx cancelled by user");
      onCancel();
    },
  } as Parameters<typeof openContractCall>[0]);
}
