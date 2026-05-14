import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { connect, disconnect, isConnected, getLocalStorage } from "@stacks/connect";

type WalletContextValue = {
  address: string | null;
  connected: boolean;
  connecting: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
};

const WalletContext = createContext<WalletContextValue>({
  address: null,
  connected: false,
  connecting: false,
  connectWallet: async () => {},
  disconnectWallet: () => {},
});

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const readAddress = useCallback(() => {
    try {
      const storage = getLocalStorage();
      return storage?.addresses?.stx?.[0]?.address ?? null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (isConnected()) {
      setAddress(readAddress());
    }
  }, [readAddress]);

  const connectWallet = useCallback(async () => {
    setConnecting(true);
    try {
      await connect({
        enableLocalStorage: true,
        forceWalletSelect: false,
        appDetails: {
          name: "BTCAppHub",
          icon: `${window.location.origin}/favicon.ico`,
        },
      } as Parameters<typeof connect>[0]);
      setAddress(readAddress());
    } catch (err) {
      console.error("[WalletContext] connect error:", err);
    } finally {
      setConnecting(false);
    }
  }, [readAddress]);

  const disconnectWallet = useCallback(() => {
    disconnect();
    setAddress(null);
  }, []);

  return (
    <WalletContext.Provider
      value={{
        address,
        connected: !!address,
        connecting,
        connectWallet,
        disconnectWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
