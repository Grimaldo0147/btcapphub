import { openContractCall } from "@stacks/connect";
import { stringAsciiCV, ClarityValue } from "@stacks/transactions";

// ─── Contract config ──────────────────────────────────────────────────────────
// Deployed to Stacks testnet — tx confirmed via clarinet deployments apply --testnet
export const REGISTRY_CONTRACT_ADDRESS =
  "ST2Z06N05H0TXDFW9WMZTQBSVAW42YKFGVZWAK3NT";
export const REGISTRY_CONTRACT_NAME = "btcapphub-registry";
export const REGISTRY_NETWORK: "testnet" | "mainnet" = "testnet";
export const STACKS_EXPLORER_BASE = "https://explorer.hiro.so";

// ─── Types ────────────────────────────────────────────────────────────────────
export type RegisterAppParams = {
  slug: string;
  name: string;
  category: string;
  website: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function getTxExplorerUrl(txId: string): string {
  return `${STACKS_EXPLORER_BASE}/txid/${txId}?chain=${REGISTRY_NETWORK}`;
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
  const args: ClarityValue[] = [
    stringAsciiCV(params.slug.slice(0, 100)),
    stringAsciiCV(params.name.slice(0, 100)),
    stringAsciiCV(params.category.slice(0, 50)),
    stringAsciiCV(params.website.slice(0, 200)),
  ];

  openContractCall({
    contractAddress: REGISTRY_CONTRACT_ADDRESS,
    contractName: REGISTRY_CONTRACT_NAME,
    functionName: "register-app",
    functionArgs: args,
    network: REGISTRY_NETWORK,
    onFinish: (data: { txId: string }) => onFinish(data.txId),
    onCancel,
  } as Parameters<typeof openContractCall>[0]);
}
