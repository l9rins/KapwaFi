import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

interface LeaderboardEntry {
  address: string;
  reputation: number;
  creditScore: number;
  loansRepaid: number;
  vouchesGiven: number;
}

const DEMO_ADDRESSES = [
  "GCLH6RIXRPBWMG7T615EUB5YZNI6GM3CS6H7B4SWDXVNAPCGUICHHBP",
  "GB7H6VFKZ4QK3C6NQ7M6X5Z2Y3A8B1N4F9D2E6W8R1T5O0I3P7L4K2J",
  "GD9W4V2KZ3P7R1T5O0I3P7L4K2J8N6F2E6W8R1T5O0I3P7L4K2J8N6",
  "GA5R4Q2K3P7R1T5O0I3P7L4K2J8N6F2E6W8R1T5O0I3P7L4K2J8N6F2",
  "GB3P7R1T5O0I3P7L4K2J8N6F2E6W8R1T5O0I3P7L4K2J8N6F2E6W8R1",
];

function getTier(score: number) {
  if (score >= 80) return { label: "Gold", color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/30" };
  if (score >= 60) return { label: "Silver", color: "text-gray-300 bg-gray-300/10 border-gray-300/30" };
  if (score >= 40) return { label: "Bronze", color: "text-orange-400 bg-orange-400/10 border-orange-400/30" };
  return { label: "New", color: "text-gray-500 bg-gray-500/10 border-gray-500/30" };
}

function getMedal(index: number) {
  if (index === 0) return "1st";
  if (index === 1) return "2nd";
  if (index === 2) return "3rd";
  return `${index + 1}th`;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEntries(
        DEMO_ADDRESSES.map((addr, i) => ({
          address: addr,
          reputation: Math.floor(Math.random() * 40) + 60,
          creditScore: Math.floor(Math.random() * 40) + 60,
          loansRepaid: Math.floor(Math.random() * 15) + 1,
          vouchesGiven: Math.floor(Math.random() * 20) + 1,
        })).sort((a, b) => b.reputation - a.reputation)
      );
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-100 rounded w-2/3"></div>
          <div className="space-y-3 mt-8">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Reputation Leaderboard</h1>
        <p className="text-gray-500">
          Top members by on-chain reputation score. Earn reputation by repaying loans and vouching for peers.
        </p>
      </div>

      {/* Tier Legend */}
      <div className="flex gap-4 mb-6 text-xs">
        <span className="px-2 py-1 rounded-full border border-yellow-500/30 text-yellow-500 bg-yellow-500/10">Gold (80+)</span>
        <span className="px-2 py-1 rounded-full border border-gray-300/30 text-gray-300 bg-gray-300/10">Silver (60+)</span>
        <span className="px-2 py-1 rounded-full border border-orange-400/30 text-orange-400 bg-orange-400/10">Bronze (40+)</span>
      </div>

      {/* Leaderboard */}
      <div className="space-y-3">
        {entries.map((entry, index) => {
          const tier = getTier(entry.reputation);
          return (
            <div key={entry.address} className={`bg-white rounded-xl border p-4 flex items-center gap-4 ${
              index === 0 ? "border-yellow-300 shadow-sm shadow-yellow-100" : "border-gray-100"
            }`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                index === 0 ? "bg-yellow-100 text-yellow-700" :
                index === 1 ? "bg-gray-100 text-gray-600" :
                index === 2 ? "bg-orange-100 text-orange-700" :
                "bg-gray-50 text-gray-500"
              }`}>
                {getMedal(index)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-mono text-gray-800 truncate">
                    {entry.address.slice(0, 8)}...{entry.address.slice(-4)}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${tier.color}`}>
                    {tier.label}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  {entry.loansRepaid} loans repaid · {entry.vouchesGiven} vouches given
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-slate-900">{entry.reputation}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">reputation</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA */}
      <div className="mt-8 text-center">
        <Link to="/create-group" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl inline-block transition-colors">
          Join a Group to Start Earning
        </Link>
      </div>
    </div>
  );
}
