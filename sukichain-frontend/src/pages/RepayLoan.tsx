import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { repayLoan, getLoan } from "@/lib/contract";
import { STELLAR_EXPERT_TX } from "@/lib/constants";

export default function RepayLoan() {
  const { id: groupId, loanId } = useParams();
  const lid = Number(loanId);
  const navigate = useNavigate();
  const { wallet, connect, loading: walletLoading } = useWallet();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string; txHash?: string } | null>(null);

  const handleRepay = async () => {
    if (!wallet.address) return;
    setLoading(true);
    try {
      const result = await repayLoan(wallet.address, lid);
      setToast({
        type: "success",
        message: "Loan repaid successfully! Your reputation has increased.",
        txHash: result?.hash,
      });
      setTimeout(() => navigate(`/group/${groupId}`), 2000);
    } catch (e: any) {
      setToast({ type: "error", message: e.message || "Failed to repay" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-lg mx-auto px-6">
        {toast && (
          <div className={`mb-4 p-3 rounded-lg text-sm font-medium ${
            toast.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"
          }`}>
            {toast.message}
            {toast.txHash && (
              <a href={`${STELLAR_EXPERT_TX}/${toast.txHash}`} target="_blank" rel="noopener noreferrer" className="ml-2 underline font-normal">
                View TX &rarr;
              </a>
            )}
            <button onClick={() => setToast(null)} className="ml-2 underline font-normal">dismiss</button>
          </div>
        )}
        <h1 className="text-3xl font-bold mb-8 text-slate-900">Repay Loan</h1>

        {!wallet.connected ? (
          <button onClick={connect} disabled={walletLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">
            {walletLoading ? "Connecting..." : "Connect Freighter Wallet"}
          </button>
        ) : (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
              <h3 className="font-bold text-green-800 mb-2">Loan #{lid}</h3>
              <p className="text-sm text-green-700">
                Repaying your loan will transfer the principal + 4% interest back to the group pool.
                Your reputation score will increase by 20 points.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="text-sm text-gray-500 mb-1">Interest Rate</div>
              <div className="text-2xl font-bold text-blue-600">4% flat</div>
              <div className="text-xs text-gray-400 mt-1">vs ~20% from informal lenders</div>
            </div>

            <button
              onClick={handleRepay}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg"
            >
              {loading ? "Processing..." : "Repay Loan"}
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
