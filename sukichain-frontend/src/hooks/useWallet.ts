import { useState, useEffect, useCallback } from "react";
import { connectWallet, readWallet } from "@/lib/freighter";

export interface WalletState {
  connected: boolean;
  address: string;
  network: string;
  networkError: string;
}

const initial: WalletState = { connected: false, address: "", network: "", networkError: "" };

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>(initial);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const snap = await readWallet();
      setWallet(snap);
    } catch {
      setWallet(initial);
    }
  }, []);

  const connect = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await connectWallet();
      setWallet(snap);
    } catch (e) {
      console.error("Wallet connect failed:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = useCallback(() => setWallet(initial), []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { wallet, loading, connect, disconnect, refresh };
}
