import React from "react";
import { Link } from "react-router-dom";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-neutral-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-orange-400">
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-orange-500/20 bg-orange-500/10 text-xl">
                ₿
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-orange-400">BTCAppHub</span>
                <span className="text-[10px] uppercase tracking-wide text-white/45">
                  Bitcoin App Discovery Layer
                </span>
              </div>
            </span>
          </Link>

          <nav className="flex items-center gap-3 text-sm sm:gap-6">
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
            <Link
              to="/submit"
              className="rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-orange-300 transition hover:bg-orange-500 hover:text-white"
            >
              Submit
            </Link>
          </nav>
        </div>
      </header>

      <main className="pb-24">{children}</main>
    </div>
  );
}