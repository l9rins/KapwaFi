import { useState } from "react";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { createGroup } from "@/lib/contract";

export default function CreateGroup() {
  const { wallet, connect, loading: walletLoading } = useWallet();
  const [members, setMembers] = useState<string[]>([""]);
  const [amount, setAmount] = useState("100");
  const [interval, setInterval_] = useState("86400");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ groupId: number } | null>(null);
  const [error, setError] = useState("");

  const addMember = () => setMembers([...members, ""]);
  const removeMember = (i: number) => setMembers(members.filter((_, idx) => idx !== i));
  const updateMember = (i: number, v: string) => {
    const next = [...members];
    next[i] = v;
    setMembers(next);
  };

  const handleCreate = async () => {
    if (!wallet.connected || !wallet.address) return;
    const validMembers = [wallet.address, ...members.filter((m) => m.trim())];
    if (validMembers.length < 4) {
      setError("Need at least 4 members (including yourself)");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { groupId } = await createGroup(wallet.address, validMembers, Number(amount), Number(interval));
      setResult({ groupId: groupId ?? 0 });
    } catch (e: any) {
      setError(e.message || "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-2xl font-bold mb-2">Group Created!</h2>
          <p className="text-gray-600 mb-6">Your lending group is now live on Stellar Testnet.</p>
          <Link
            to={`/group/${result.groupId}`}
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-lg mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8 text-slate-900">Create a Lending Group</h1>

        {!wallet.connected ? (
          <button
            onClick={connect}
            disabled={walletLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg"
          >
            {walletLoading ? "Connecting..." : "Connect Freighter Wallet"}
          </button>
        ) : (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800 break-all">
              Connected: {wallet.address.slice(0, 8)}...{wallet.address.slice(-4)}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Group Members (addresses)
              </label>
              {members.map((m, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    value={m}
                    onChange={(e) => updateMember(i, e.target.value)}
                    placeholder="G... address"
                    className="flex-1 min-w-0 border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    onClick={() => removeMember(i)}
                    className="text-red-500 hover:text-red-700 px-2"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button onClick={addMember} className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                + Add Member
              </button>
              <p className="text-xs text-gray-500 mt-1">You are automatically included. Need 4-8 total.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contribution Amount (mUSDC)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contribution Interval (seconds)</label>
              <input
                type="number"
                value={interval}
                onChange={(e) => setInterval_(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
              <p className="text-xs text-gray-500 mt-1">86400 = daily, 604800 = weekly</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">{error}</div>
            )}

            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg"
            >
              {loading ? "Creating..." : "Create Group"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
