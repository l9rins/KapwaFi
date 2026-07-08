import {
  isConnected,
  requestAccess,
  getAddress,
  signTransaction,
  getNetworkDetails,
} from "@stellar/freighter-api";

export async function connectWallet() {
  const access = await requestAccess();
  if (access.error) throw new Error(access.error);
  return readWallet();
}

export async function readWallet() {
  try {
    const result = await isConnected();
    if (!result.isConnected) {
      return { connected: false, address: "", network: "" };
    }
    const { address } = await getAddress();
    const details = await getNetworkDetails();
    return {
      connected: true,
      address,
      network: details.networkPassphrase,
    };
  } catch {
    return { connected: false, address: "", network: "" };
  }
}

export async function signAndSubmit(xdr: string) {
  const { address } = await getAddress();
  const result = await signTransaction(xdr, {
    networkPassphrase: "Test SDF Network ; September 2015",
    address,
  });
  if (result.error) throw new Error(result.error);
  return result.signedTxXdr;
}
