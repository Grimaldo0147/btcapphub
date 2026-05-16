// ─── BTCAppHub · Stacks contract configuration ────────────────────────────────
// Values are read from Vite environment variables at build time.
// Set them in a .env file (local) or in your deployment environment.
//
// VITE_REGISTRY_CONTRACT_ADDRESS  – deployer STX address
// VITE_REGISTRY_CONTRACT_NAME     – contract name (default: btcapphub-registry)
// VITE_STACKS_NETWORK             – "testnet" | "mainnet" (default: testnet)

type StacksNetwork = "testnet" | "mainnet";

function resolveNetwork(raw: string | undefined): StacksNetwork {
  if (raw === "mainnet") return "mainnet";
  return "testnet";
}

export const registryContractAddress: string =
  import.meta.env.VITE_REGISTRY_CONTRACT_ADDRESS ??
  "ST2Z06N05H0TXDFW9WMZTQBSVAW42YKFGVZWAK3NT";

export const registryContractName: string =
  import.meta.env.VITE_REGISTRY_CONTRACT_NAME ?? "btcapphub-registry";

export const stacksNetwork: StacksNetwork = resolveNetwork(
  import.meta.env.VITE_STACKS_NETWORK
);

export const isTestnet: boolean = stacksNetwork === "testnet";

export const stacksExplorerBase = "https://explorer.hiro.so";
