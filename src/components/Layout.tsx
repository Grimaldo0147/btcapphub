import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { address, connected, connecting, connectWallet, disconnectWallet } = useWallet();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-neutral-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          {/* Logo */}
          <Link to="/" className="text-orange-400">
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-orange-500/20 bg-orange-500/10 text-xl">
                ₿
              </span>
              <div className="hidden flex-col leading-tight sm:flex">
                <span className="font-bold text-orange-400">BTCAppHub</span>
                <span className="text-[10px] uppercase tracking-wide text-white/45">
                  Bitcoin App Discovery Layer
                </span>
              </div>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 text-sm sm:flex sm:gap-2">
            <Link
              to="/"
              className="rounded-full px-3 py-2 text-white/75 transition hover:bg-white/5 hover:text-orange-300"
            >
              Home
            </Link>
            <Link
              to="/apps"
              className="rounded-full px-3 py-2 text-white/75 transition hover:bg-white/5 hover:text-orange-300"
            >
              Apps
            </Link>
            {connected && (
              <Link
                to="/saved"
                className="rounded-full px-3 py-2 text-white/75 transition hover:bg-white/5 hover:text-orange-300"
              >
                Saved
              </Link>
            )}
            <Link
              to="/submit"
              className="rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-orange-300 transition hover:bg-orange-500 hover:text-white"
            >
              Submit
            </Link>

            {connected ? (
              <button
                onClick={disconnectWallet}
                title={address ?? ""}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:border-red-500/30 hover:text-red-400"
              >
                <span className="h-2 w-2 rounded-full bg-green-400" />
                {address!.slice(0, 6)}…{address!.slice(-4)}
              </button>
            ) : (
              <button
                onClick={connectWallet}
                disabled={connecting}
                className="rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-300 transition hover:bg-orange-500 hover:text-white disabled:opacity-50"
              >
                {connecting ? "Connecting…" : "Connect Wallet"}
              </button>
            )}
          </nav>

          {/* Mobile: wallet + hamburger */}
          <div className="flex items-center gap-2 sm:hidden">
            {connected ? (
              <button
                onClick={disconnectWallet}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                {address!.slice(0, 5)}…
              </button>
            ) : (
              <button
                onClick={connectWallet}
                disabled={connecting}
                className="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-300"
              >
                {connecting ? "…" : "Connect"}
              </button>
            )}

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70"
              aria-label="Toggle menu"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="border-t border-white/10 bg-neutral-950 px-6 py-4 sm:hidden">
            <div className="flex flex-col gap-2 text-sm">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-white/75 transition hover:bg-white/5 hover:text-orange-300"
              >
                Home
              </Link>
              <Link
                to="/apps"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-white/75 transition hover:bg-white/5 hover:text-orange-300"
              >
                Apps
              </Link>
              {connected && (
                <Link
                  to="/saved"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-3 text-white/75 transition hover:bg-white/5 hover:text-orange-300"
                >
                  🔖 Saved Apps
                </Link>
              )}
              <Link
                to="/submit"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-orange-500/20 bg-orange-500/10 px-4 py-3 text-center text-orange-300 transition hover:bg-orange-500 hover:text-white"
              >
                Submit App
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="pb-24">{children}</main>
    </div>
  );
}
