import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { vouchForLoan, getLoan } from "@/lib/contract";

export default function VouchPage() {
  const { loanId } = useParams();
  const id = Number(loanId);
  const navigate = useNavigate();
  const { wallet, connect, loading: walletLoading } = useWallet();
  const [loading, setLoading] = useState(false);
  const [loan, setLoan] = useState<any>(null);

  const handleVouch = async () => {
    if (!wallet.address) return;
    setLoading(true);
    try {
      await vouchForLoan(wallet.address, id);
      alert("Vouch recorded! If majority reached, loan is auto-disbursed.");
      navigate(-1);
    } catch (e: any) {
      alert(e.message || "Failed to vouch");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-lg mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8 text-slate-900">Vouch for Loan</h1>

        {!wallet.connected ? (
          <button onClick={connect} disabled={walletLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">
            {walletLoading ? "Connecting..." : "Connect Freighter Wallet"}
          </button>
        ) : (
          <div className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
              <h3 className="font-bold text-yellow-800 mb-2">Loan Request #{id}</h3>
              <p className="text-sm text-yellow-700">
                By vouching, you agree to share group liability for this loan.
                Your reputation score will be affected if the borrower defaults.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              Once a majority of group members vouch, the loan is automatically disbursed from the pool.
            </div>

            <button
              onClick={handleVouch}
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg"
            >
              {loading ? "Vouching..." : "Vouch for this Loan"}
            </button>

            <button
              onClick={() => navigate(-1)}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
