import { Link, useLocation } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { useState } from "react";

export default function Navbar() {
  const { wallet, connect, disconnect, loading } = useWallet();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  if (location.pathname === "/" || location.pathname === "/demo-seed") return null;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      {wallet.networkError && (
        <div className="bg-red-600 text-white text-xs text-center py-1 px-4">
          {wallet.networkError} Please switch Freighter to Testnet.
        </div>
      )}
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-slate-900">
          Kapwa<span className="text-blue-600">Fi</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-4">
          <Link to="/create-group" className={`text-sm font-medium ${isActive("/create-group") ? "text-blue-600" : "text-gray-600 hover:text-gray-900"}`}>
            Create Group
          </Link>
          <Link to="/leaderboard" className={`text-sm font-medium ${isActive("/leaderboard") ? "text-blue-600" : "text-gray-600 hover:text-gray-900"}`}>
            Leaderboard
          </Link>
          {wallet.connected && (
            <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
            </span>
          )}
          {wallet.connected ? (
            <button onClick={disconnect} className="text-xs text-gray-500 hover:text-gray-700">
              Disconnect
            </button>
          ) : (
            <button onClick={connect} disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-1.5 px-4 rounded-lg">
              {loading ? "..." : "Connect"}
            </button>
          )}
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 px-4 py-3 space-y-3">
          <Link to="/create-group" onClick={() => setMenuOpen(false)}
            className="block text-sm font-medium text-gray-700 hover:text-blue-600">
            Create Group
          </Link>
          <Link to="/leaderboard" onClick={() => setMenuOpen(false)}
            className="block text-sm font-medium text-gray-700 hover:text-blue-600">
            Leaderboard
          </Link>
          {wallet.connected && (
            <div className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full inline-block">
              {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
            </div>
          )}
          {wallet.connected ? (
            <button onClick={() => { disconnect(); setMenuOpen(false); }}
              className="block text-sm text-gray-500 hover:text-gray-700">
              Disconnect
            </button>
          ) : (
            <button onClick={() => { connect(); setMenuOpen(false); }} disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-2 px-4 rounded-lg w-full">
              {loading ? "Connecting..." : "Connect Wallet"}
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
