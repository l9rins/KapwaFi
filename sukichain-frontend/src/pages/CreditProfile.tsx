import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { getMember, getReputation } from "@/lib/contract";

function ReputationGauge({ score }: { score: number }) {
  const maxScore = 200;
  const percentage = Math.min((score / maxScore) * 100, 100);
  const tier = score >= 150 ? "Gold" : score >= 120 ? "Silver" : score >= 100 ? "Bronze" : "New";
  const tierColor = score >= 150 ? "text-yellow-500" : score >= 120 ? "text-gray-400" : score >= 100 ? "text-amber-600" : "text-gray-400";
  const barColor = score >= 150 ? "bg-yellow-500" : score >= 120 ? "bg-gray-400" : score >= 100 ? "bg-amber-600" : "bg-gray-300";

  return (
    <div className="text-center">
      <div className="relative w-32 h-32 mx-auto mb-4">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor"
            strokeWidth="10" strokeDasharray={`${percentage * 3.14} 314`}
            className={tierColor} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-3xl font-bold text-slate-900">{score}</div>
          <div className={`text-xs font-bold ${tierColor}`}>{tier}</div>
        </div>
      </div>
      <div className="text-sm text-gray-500">Reputation Score</div>
    </div>
  );
}

export default function CreditProfile() {
  const { address } = useParams();
  const { wallet, connect, loading: walletLoading } = useWallet();
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const targetAddress = address || wallet.address;

  useEffect(() => {
    if (targetAddress) loadMember();
  }, [targetAddress]);

  const loadMember = async () => {
    if (!targetAddress) return;
    setLoading(true);
    try {
      const m = await getMember(targetAddress);
      setMember(m);
    } catch {
      setMember(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-gray-500 text-lg">Loading credit profile...</div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h2 className="text-xl font-bold text-gray-700 mb-2">No credit profile found</h2>
          <p className="text-gray-500 mb-4">This address hasn't joined a lending group yet.</p>
          <Link to="/create-group" className="text-blue-600 hover:underline">Create a group to start building credit &rarr;</Link>
        </div>
      </div>
    );
  }

  const maxLoan = member.total_contributed * 3;
  const loanUsagePercent = member.active_loan_id !== null ? 100 : 0;
  const tier = member.reputation_score >= 150 ? "Gold" : member.reputation_score >= 120 ? "Silver" : member.reputation_score >= 100 ? "Bronze" : "New";

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-lg mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-8 text-slate-900">Credit Profile</h1>

        {/* Address */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="text-xs text-gray-500 mb-1">Address</div>
          <div className="font-mono text-sm text-gray-800 break-all">{targetAddress}</div>
        </div>

        {/* Reputation Gauge */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <ReputationGauge score={member.reputation_score} />
          <div className="mt-4 text-center text-sm text-gray-500">
            {member.reputation_score >= 150 && "Excellent reputation — access to highest loan amounts"}
            {member.reputation_score >= 120 && member.reputation_score < 150 && "Strong reputation — trusted by your group"}
            {member.reputation_score >= 100 && member.reputation_score < 120 && "Good standing — eligible for loans"}
            {member.reputation_score < 100 && "Building reputation — contribute more to unlock loans"}
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-slate-900 mb-4">Credit Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">Total Contributed</div>
              <div className="text-lg font-bold text-blue-600">{member.total_contributed?.toLocaleString() || 0} <span className="text-sm">mUSDC</span></div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">Max Loan Amount</div>
              <div className="text-lg font-bold text-green-600">{maxLoan.toLocaleString()} <span className="text-sm">mUSDC</span></div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">Contribution Streak</div>
              <div className="text-lg font-bold text-orange-600">{member.consecutive_on_time || 0} <span className="text-sm">on-time</span></div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">Credit Tier</div>
              <div className={`text-lg font-bold ${tier === "Gold" ? "text-yellow-500" : tier === "Silver" ? "text-gray-400" : tier === "Bronze" ? "text-amber-600" : "text-gray-400"}`}>{tier}</div>
            </div>
          </div>
        </div>

        {/* Active Loan */}
        {member.active_loan_id !== null && (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-6">
            <h2 className="font-bold text-orange-800 mb-2">Active Loan</h2>
            <p className="text-sm text-orange-700">
              You have an active loan (ID: {member.active_loan_id}). Repay it to boost your reputation by +20 points.
            </p>
            <Link to={`/group/0/loan/${member.active_loan_id}/repay`}
              className="inline-block mt-3 bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-lg text-sm">
              Repay Loan &rarr;
            </Link>
          </div>
        )}

        {/* Interest Comparison */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-slate-900 mb-4">Your Rate vs. Alternatives</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-sm text-green-800 font-medium">KapwaFi</span>
              <span className="text-lg font-bold text-green-600">4%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
              <span className="text-sm text-red-800 font-medium">Informal "5-6" Lenders</span>
              <span className="text-lg font-bold text-red-600">~20%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-800 font-medium">Predatory Loan Apps</span>
              <span className="text-lg font-bold text-gray-600">20%+</span>
            </div>
          </div>
          <div className="mt-3 text-xs text-gray-500 text-center">
            You save <span className="font-bold text-green-600">16%</span> per cycle compared to informal lenders
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/" className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 rounded-lg text-center">
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
