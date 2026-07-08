import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { getToken, getGroup, getLoan } from "@/lib/contract";
import { CONTRACT_ID, MUSDC_ID, STELLAR_EXPERT_TX } from "@/lib/constants";

const ADMIN_ADDRESS = "GCLH6RIXRPBWMG7T65N5EUB5YZNI6GM3CS6H7B4SWDXVNAPCGUICHHBP";

export default function AdminPanel() {
  const { wallet, connect, loading: walletLoading } = useWallet();
  const [tokenAddress, setTokenAddress] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProtocolData();
  }, []);

  const loadProtocolData = async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setTokenAddress(token || "");
    } catch (e) {
      console.error("Failed to load protocol data:", e);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = wallet.address === ADMIN_ADDRESS;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-gray-500 text-lg">Loading protocol data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-2 text-slate-900">Admin Panel</h1>
        <p className="text-gray-500 text-sm mb-8">Protocol management and monitoring</p>

        {!wallet.connected ? (
          <button onClick={connect} disabled={walletLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">
            {walletLoading ? "Connecting..." : "Connect Admin Wallet"}
          </button>
        ) : !isAdmin ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <div className="text-4xl mb-4">🔒</div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">Not Authorized</h2>
            <p className="text-gray-500 mb-4">
              Connected: {wallet.address.slice(0, 8)}...{wallet.address.slice(-4)}
            </p>
            <p className="text-sm text-gray-500">
              Admin access requires the deployer address.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Admin Badge */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Admin access verified
            </div>

            {/* Contract Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="font-bold text-slate-900 mb-4">Contract Details</h2>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-500">KapwaFi Lending Contract</div>
                  <a href={`https://stellar.expert/testnet/contract/${CONTRACT_ID}`}
                    target="_blank" rel="noopener noreferrer"
                    className="font-mono text-sm text-blue-600 hover:underline break-all">
                    {CONTRACT_ID}
                  </a>
                </div>
                <div>
                  <div className="text-xs text-gray-500">mUSDC Token Contract</div>
                  <a href={`https://stellar.expert/testnet/contract/${MUSDC_ID}`}
                    target="_blank" rel="noopener noreferrer"
                    className="font-mono text-sm text-blue-600 hover:underline break-all">
                    {MUSDC_ID}
                  </a>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Admin Address</div>
                  <div className="font-mono text-sm text-gray-800 break-all">{ADMIN_ADDRESS}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Network</div>
                  <div className="text-sm text-gray-800">Stellar Testnet</div>
                </div>
              </div>
            </div>

            {/* Protocol Parameters */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="font-bold text-slate-900 mb-4">Protocol Parameters</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Interest Rate</div>
                  <div className="font-bold text-blue-600">4% flat (400 bps)</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Loan Multiplier</div>
                  <div className="font-bold text-blue-600">3x contributions</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Min Group Size</div>
                  <div className="font-bold text-blue-600">4 members</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Max Group Size</div>
                  <div className="font-bold text-blue-600">8 members</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Initial Reputation</div>
                  <div className="font-bold text-blue-600">100 points</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Min Reputation for Loan</div>
                  <div className="font-bold text-blue-600">100 points</div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="font-bold text-slate-900 mb-4">Quick Links</h2>
              <div className="space-y-2">
                <a href={`https://stellar.expert/testnet/contract/${CONTRACT_ID}`}
                  target="_blank" rel="noopener noreferrer"
                  className="block p-3 bg-gray-50 rounded-lg text-sm text-blue-600 hover:bg-gray-100 transition-colors">
                  View Contract on Stellar Explorer &rarr;
                </a>
                <a href={`https://stellar.expert/testnet/contract/${MUSDC_ID}`}
                  target="_blank" rel="noopener noreferrer"
                  className="block p-3 bg-gray-50 rounded-lg text-sm text-blue-600 hover:bg-gray-100 transition-colors">
                  View mUSDC Token on Stellar Explorer &rarr;
                </a>
                <Link to="/"
                  className="block p-3 bg-gray-50 rounded-lg text-sm text-blue-600 hover:bg-gray-100 transition-colors">
                  Back to Home &rarr;
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
