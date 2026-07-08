import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      <div className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            Suki<span className="text-blue-400">Chain</span>
          </h1>
          <p className="text-xl text-blue-300 italic mb-8">
            "No collateral. No shakedowns. Just people vouching for people."
          </p>
        </div>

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
            SukiChain digitizes the Grameen-style joint-liability lending model on Stellar.
            Small trusted groups pool contributions into an on-chain treasury, build reputation
            through consistent participation, and unlock transparent, fixed-rate micro-loans
            backed by peer vouching instead of collateral.
          </p>
        </div>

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
            Demo
          </Link>
        </div>

        <div className="mt-16 text-center text-sm text-gray-500">
          Built on Stellar Testnet | APAC Stellar Hackathon — Local Finance & Real World Access
        </div>
      </div>
    </div>
  );
}
