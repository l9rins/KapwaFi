import { Link } from "react-router-dom";
import { CONTRACT_ID, MUSDC_ID, STELLAR_EXPERT_TX } from "@/lib/constants";
import ActivityFeed from "@/components/ActivityFeed";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      <div className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <div className="inline-block bg-green-500/20 text-green-400 text-xs font-bold px-3 py-1 rounded-full mb-4 border border-green-500/30">
            LIVE ON STELLAR TESTNET
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            Kapwa<span className="text-blue-400">Fi</span>
          </h1>
          <p className="text-xl text-blue-300 italic mb-8">
            "No collateral. No shakedowns. Just people vouching for people."
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Peer-backed micro-credit on Stellar. Built for the 99.6% of Philippine MSMEs
            locked out of formal credit.
          </p>
        </div>

        {/* Live Protocol Data */}
        <div className="bg-white/5 backdrop-blur rounded-2xl p-6 mb-12 border border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-green-400">Live Protocol</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-white">4%</div>
              <div className="text-xs text-gray-400">Interest Rate</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">3x</div>
              <div className="text-xs text-gray-400">Loan Cap</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">4-8</div>
              <div className="text-xs text-gray-400">Group Size</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">100+</div>
              <div className="text-xs text-gray-400">Min Reputation</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap justify-center gap-4 text-xs text-gray-400">
            <a href={`https://stellar.expert/testnet/contract/${CONTRACT_ID}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 transition-colors">
              Contract: {CONTRACT_ID.slice(0, 8)}...{CONTRACT_ID.slice(-4)} &rarr;
            </a>
            <span>|</span>
            <a href={`https://stellar.expert/testnet/contract/${MUSDC_ID}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 transition-colors">
              mUSDC: {MUSDC_ID.slice(0, 8)}...{MUSDC_ID.slice(-4)} &rarr;
            </a>
          </div>
        </div>

        {/* Problem */}
        <div className="bg-white/5 backdrop-blur rounded-2xl p-8 mb-12 border border-white/10">
          <h2 className="text-2xl font-bold mb-4 text-blue-300">The Problem</h2>
          <p className="text-gray-300 leading-relaxed mb-6">
            Filipino micro-entrepreneurs — sari-sari store owners, market vendors, tricycle drivers —
            are locked out of formal credit. No collateral, no paperwork, no chance. That pushes them to
            informal "5-6" lenders charging <span className="text-red-400 font-bold">~20% interest per cycle</span> with
            aggressive daily collection, or predatory loan apps with hidden fees and harassment.
            Roughly <span className="text-white font-bold">99.6% of Philippine businesses</span> are MSMEs
            operating inside this exact credit gap.
          </p>

          <h2 className="text-2xl font-bold mb-4 text-green-300">The Solution</h2>
          <p className="text-gray-300 leading-relaxed">
            KapwaFi digitizes the Grameen-style joint-liability lending model on Stellar.
            Small trusted groups pool contributions into an on-chain treasury, build reputation
            through consistent participation, and unlock transparent, fixed-rate micro-loans
            backed by peer vouching instead of collateral.
          </p>
        </div>

        {/* How It Works */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-center text-white">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              { step: "1", title: "Create Group", desc: "4-8 trusted friends", color: "blue" },
              { step: "2", title: "Contribute", desc: "Pool mUSDC on-chain", color: "blue" },
              { step: "3", title: "Request Loan", desc: "Up to 3x contributions", color: "yellow" },
              { step: "4", title: "Vouch", desc: "Majority must approve", color: "yellow" },
              { step: "5", title: "Repay", desc: "4% flat, boost rep", color: "green" },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className={`w-10 h-10 rounded-full bg-${item.color}-500/20 border border-${item.color}-500/30 flex items-center justify-center mx-auto mb-2 text-${item.color}-400 font-bold`}>
                  {item.step}
                </div>
                <div className="text-sm font-bold text-white">{item.title}</div>
                <div className="text-xs text-gray-400">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          <div className="bg-white/5 rounded-xl p-6 text-center border border-white/10">
            <div className="text-3xl font-bold text-green-400 mb-2">4%</div>
            <div className="text-sm text-gray-400">Fixed interest rate</div>
          </div>
          <div className="bg-white/5 rounded-xl p-6 text-center border border-white/10">
            <div className="text-3xl font-bold text-red-400 mb-2">~20%</div>
            <div className="text-sm text-gray-400">Informal lender rate</div>
          </div>
          <div className="bg-white/5 rounded-xl p-6 text-center border border-white/10">
            <div className="text-3xl font-bold text-blue-400 mb-2">3x</div>
            <div className="text-sm text-gray-400">Loan cap (your contributions)</div>
          </div>
        </div>

        {/* Why Stellar */}
        <div className="bg-white/5 backdrop-blur rounded-2xl p-8 mb-12 border border-white/10">
          <h2 className="text-2xl font-bold mb-6 text-center text-white">Why Stellar</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl mb-3">&#9889;</div>
              <div className="text-lg font-bold text-white mb-1">Low Fees</div>
              <div className="text-sm text-gray-400">
                Micro-transactions need micro-fees. Stellar TX fees are fractions of a cent — critical for lending 10-100 mUSDC at a time.
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-3">&#128640;</div>
              <div className="text-lg font-bold text-white mb-1">Fast Finality</div>
              <div className="text-sm text-gray-400">
                5-6 second ledger close time. Loans disburse instantly when majority vouches. No waiting for block confirmations.
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-3">&#128274;</div>
              <div className="text-lg font-bold text-white mb-1">Soroban Smart Contracts</div>
              <div className="text-sm text-gray-400">
                Rust-based, secure, purpose-built for DeFi. Our 13-function contract compiles to just 13KB WASM.
              </div>
            </div>
          </div>
          <div className="mt-6 text-center text-sm text-gray-500">
            Built with Soroban SDK v26.1.0 · Freighter Wallet · Stellar Asset Contract (mUSDC)
          </div>
        </div>

        {/* Live Activity */}
        <div className="mb-12">
          <ActivityFeed />
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/create-group"
            className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors mr-4"
          >
            Get Started
          </Link>
          <Link
            to="/demo-seed"
            className="inline-block bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors border border-white/20"
          >
            Run Demo
          </Link>
        </div>

        <div className="mt-16 text-center text-sm text-gray-500">
          Built on Stellar Testnet | APAC Stellar Hackathon — Local Finance & Real World Access
        </div>
      </div>
    </div>
  );
}
