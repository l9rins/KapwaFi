import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { getGroup, getMember, getGroupLoans, contribute } from "@/lib/contract";
import { STELLAR_EXPERT_TX, CONTRACT_ID } from "@/lib/constants";
import ActivityFeed from "@/components/ActivityFeed";

export default function Dashboard() {
  const { id } = useParams();
  const groupId = Number(id);
  const { wallet, connect, loading: walletLoading } = useWallet();
  const [group, setGroup] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [contributing, setContributing] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string; txHash?: string } | null>(null);

  useEffect(() => {
    loadData();
  }, [groupId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const g = await getGroup(groupId);
      setGroup(g);
      if (g?.members) {
        const memberData = await Promise.all(
          g.members.map(async (m: any) => {
            const addr = typeof m === "string" ? m : m.address || m.toString();
            try {
              return await getMember(addr);
            } catch {
              return { address: addr, reputation_score: 0, total_contributed: 0, consecutive_on_time: 0 };
            }
          })
        );
        setMembers(memberData);
      }
      const l = await getGroupLoans(groupId);
      setLoans(Array.isArray(l) ? l : []);
    } catch (e) {
      console.error("Failed to load group:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleContribute = async () => {
    if (!wallet.address) return;
    setContributing(true);
    try {
      const result = await contribute(wallet.address, groupId);
      await loadData();
      const hash = result?.hash;
      setToast({
        type: "success",
        message: hash
          ? `Contribution successful! View on Stellar Expert`
          : "Contribution successful! Pool balance updated.",
        txHash: hash,
      });
    } catch (e: any) {
      setToast({ type: "error", message: e.message || "Failed to contribute" });
    } finally {
      setContributing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-gray-500 text-lg">Loading group...</div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h2 className="text-xl font-bold text-gray-700 mb-2">Group not found</h2>
          <Link to="/create-group" className="text-blue-600 hover:underline">Create one →</Link>
        </div>
      </div>
    );
  }

  const activeLoans = loans.filter((l: any) => l.disbursed && !l.repaid && !l.defaulted);
  const pendingLoans = loans.filter((l: any) => !l.disbursed && !l.repaid && !l.defaulted);
  const completedLoans = loans.filter((l: any) => l.repaid || l.defaulted);

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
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
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Group #{groupId}</h1>
            <p className="text-gray-500 text-sm">{members.length} members · {group.contribution_amount} mUSDC per contribution</p>
          </div>
          {!wallet.connected ? (
            <button onClick={connect} disabled={walletLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-sm self-start">
              Connect Wallet
            </button>
          ) : (
            <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full self-start">
              {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
            </span>
          )}
        </div>

        {/* Pool Balance */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white mb-8">
          <div className="text-sm opacity-80 mb-1">Pool Balance</div>
          <div className="text-4xl font-bold">{group.pool_balance?.toLocaleString() || "0"} <span className="text-lg">mUSDC</span></div>
          <button
            onClick={handleContribute}
            disabled={contributing || !wallet.connected}
            className="mt-4 bg-white/20 hover:bg-white/30 disabled:bg-white/10 text-white font-bold py-2 px-6 rounded-lg text-sm transition-colors"
          >
            {contributing ? "Contributing..." : `Contribute ${group.contribution_amount} mUSDC`}
          </button>
        </div>

        {/* Activity Feed */}
        <div className="mb-8">
          <ActivityFeed compact />
        </div>

        {/* Members */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Members</h2>
          <div className="space-y-3">
            {members.map((m: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <Link to={`/credit/${m.address}`} className="font-mono text-sm text-gray-800 hover:text-blue-600 hover:underline">
                    {typeof m?.address === "string" ? `${m.address.slice(0, 8)}...${m.address.slice(-4)}` : `Member ${i}`}
                  </Link>
                  <div className="text-xs text-gray-500">
                    Contributed: {m.total_contributed?.toLocaleString() || 0} mUSDC · Streak: {m.consecutive_on_time || 0}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-blue-600">Rep: {m.reputation_score || 0}</div>
                  {m.active_loan_id !== null && m.active_loan_id !== undefined && (
                    <div className="text-xs text-orange-500">Has active loan</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Loans */}
        {activeLoans.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Active Loans</h2>
            {activeLoans.map((loan: any, i: number) => (
              <div key={i} className="p-4 bg-green-50 border border-green-200 rounded-lg mb-3">
                <div className="flex justify-between">
                  <div>
                    <div className="font-bold text-green-800">{loan.principal?.toLocaleString()} mUSDC</div>
                    <div className="text-xs text-green-600">
                      Borrower: {typeof loan.borrower === "string" ? `${loan.borrower.slice(0, 8)}...` : "Unknown"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500">4% interest</div>
                    {wallet.address && loan.borrower === wallet.address && (
                      <Link to={`/loan/${loan.id}/repay`} className="text-sm text-blue-600 hover:underline font-medium">
                        Repay →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pending Vouching */}
        {pendingLoans.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Pending Loan Requests</h2>
            {pendingLoans.map((loan: any, i: number) => (
              <div key={i} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                  <div>
                    <div className="font-bold text-yellow-800">{loan.principal?.toLocaleString()} mUSDC</div>
                    <div className="text-xs text-yellow-600">
                      From: {typeof loan.borrower === "string" ? `${loan.borrower.slice(0, 8)}...` : "Unknown"}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Vouches: {loan.vouchers?.length || 0} / {Math.floor((members.length - 1) / 2) + 1} needed
                    </div>
                  </div>
                  {wallet.connected && wallet.address && loan.borrower !== wallet.address && (
                    <Link
                      to={`/loan/${loan.id}/vouch`}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg text-sm text-center"
                    >
                      Vouch
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Completed Loans */}
        {completedLoans.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Loan History</h2>
            {completedLoans.map((loan: any, i: number) => (
              <div key={i} className={`p-4 rounded-lg mb-3 border ${
                loan.repaid ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
              }`}>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
                  <div>
                    <div className={`font-bold ${loan.repaid ? "text-green-800" : "text-red-800"}`}>
                      {loan.principal?.toLocaleString()} mUSDC
                      <span className={`ml-2 text-xs font-normal px-2 py-0.5 rounded-full ${
                        loan.repaid ? "bg-green-200 text-green-700" : "bg-red-200 text-red-700"
                      }`}>
                        {loan.repaid ? "Repaid" : "Defaulted"}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600">
                      Borrower: {typeof loan.borrower === "string" ? `${loan.borrower.slice(0, 8)}...${loan.borrower.slice(-4)}` : "Unknown"}
                      {loan.repaid && " · +20 reputation"}
                      {loan.defaulted && " · -20 reputation"}
                    </div>
                  </div>
                  <a href={`https://stellar.expert/testnet/contract/${CONTRACT_ID}`}
                    target="_blank" rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline self-start">
                    View on Explorer &rarr;
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Yield Preview */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-6 text-white mb-8">
          <div className="flex items-center gap-2 mb-3">
            <div className="text-sm font-bold opacity-90">Yield Preview</div>
            <span className="bg-white/20 text-xs px-2 py-0.5 rounded-full">Coming Soon</span>
          </div>
          <div className="text-sm opacity-80 mb-3">
            Idle pool funds can earn yield through Blend Capital supply-side integration.
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs opacity-60">Pool Balance</div>
              <div className="text-xl font-bold">{group.pool_balance?.toLocaleString() || "0"} mUSDC</div>
            </div>
            <div>
              <div className="text-xs opacity-60">Est. Annual Yield (5% APY)</div>
              <div className="text-xl font-bold">{((group.pool_balance || 0) * 0.05).toFixed(2)} mUSDC</div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-white/20 text-xs opacity-60">
            Powered by Blend Protocol — overcollateralized lending, supply-side only
          </div>
        </div>

        {/* Protocol Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3">Protocol</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-500">Interest Rate</div>
              <div className="font-bold text-blue-600">4% flat</div>
            </div>
            <div>
              <div className="text-gray-500">Loan Cap</div>
              <div className="font-bold text-blue-600">3x contributions</div>
            </div>
            <div>
              <div className="text-gray-500">Vouching</div>
              <div className="font-bold text-blue-600">Majority (&gt;50%)</div>
            </div>
            <div>
              <div className="text-gray-500">Network</div>
              <div className="font-bold text-blue-600">Stellar Testnet</div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <a href={`https://stellar.expert/testnet/contract/${CONTRACT_ID}`}
              target="_blank" rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline">
              View Contract on Stellar Explorer &rarr;
            </a>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to={`/group/${groupId}/request-loan`}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg text-center"
          >
            Request Loan
          </Link>
          <Link
            to="/"
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 rounded-lg text-center"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
