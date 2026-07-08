import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { requestLoan, getMember } from "@/lib/contract";

export default function RequestLoan() {
  const { id } = useParams();
  const groupId = Number(id);
  const navigate = useNavigate();
  const { wallet, connect, loading: walletLoading } = useWallet();
  const [amount, setAmount] = useState("");
  const [duration, setDuration] = useState("2592000");
  const [loading, setLoading] = useState(false);
  const [memberData, setMemberData] = useState<any>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadMember = async () => {
    if (!wallet.address) return;
    try {
      const m = await getMember(wallet.address);
      setMemberData(m);
    } catch {}
  };

  useEffect(() => {
    if (wallet.address) loadMember();
  }, [wallet.address]);

  const maxLoan = memberData ? memberData.total_contributed * 3 : 0;
  const eligible = memberData && memberData.reputation_score >= 100 && !memberData.active_loan_id;

  const handleSubmit = async () => {
    if (!wallet.address) return;
    setLoading(true);
    try {
      await requestLoan(wallet.address, groupId, Number(amount), Number(duration));
      navigate(`/group/${groupId}`);
    } catch (e: any) {
      setToast({ type: "error", message: e.message || "Failed" });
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
            <button onClick={() => setToast(null)} className="ml-2 underline">dismiss</button>
          </div>
        )}
        <h1 className="text-3xl font-bold mb-8 text-slate-900">Request a Loan</h1>

        {!wallet.connected ? (
          <button onClick={connect} disabled={walletLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">
            {walletLoading ? "Connecting..." : "Connect Freighter Wallet"}
          </button>
        ) : (
          <div className="space-y-6">
            {memberData && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-bold text-gray-800 mb-3">Your Eligibility</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-gray-500">Reputation</div>
                    <div className="text-xl font-bold text-blue-600">{memberData.reputation_score}</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-gray-500">Max Loan</div>
                    <div className="text-xl font-bold text-green-600">{maxLoan.toLocaleString()} mUSDC</div>
                  </div>
                </div>
                {eligible ? (
                  <div className="mt-3 text-sm text-green-700 bg-green-50 rounded-lg p-2">✅ Eligible for loan</div>
                ) : (
                  <div className="mt-3 text-sm text-red-700 bg-red-50 rounded-lg p-2">
                    {!eligible && memberData.active_loan_id !== null && "⚠️ You already have an active loan"}
                    {memberData.reputation_score < 100 && "⚠️ Reputation too low (need 100+)"}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount (mUSDC)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
              {amount && Number(amount) > maxLoan && (
                <p className="text-xs text-red-500 mt-1">Exceeds max loanable amount</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="604800">1 Week</option>
                <option value="2592000">30 Days</option>
                <option value="7776000">90 Days</option>
              </select>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <strong>4% flat interest</strong> — Compare to ~20% from informal lenders.
              Your group members will vouch before disbursement.
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || !amount || Number(amount) <= 0}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg"
            >
              {loading ? "Submitting..." : "Request Loan"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
