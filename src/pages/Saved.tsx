import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import AppCard from "../components/AppCard";
import { useWallet } from "../context/WalletContext";
import { getFavoriteAppIds } from "../lib/favorites";
import { supabase } from "../lib/supabase";
import { AppItem } from "../types";

type SupabaseAppRow = {
  id: number;
  name: string;
  slug: string;
  category: string;
  short_description: string;
  full_description: string;
  website_url: string;
  x_url: string;
  logo_url: string | null;
  audit_status: "Audited" | "Not Audited" | "Unknown";
  risk_level: "Low" | "Medium" | "High" | "Unknown";
  featured: boolean;
  verified: boolean;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

function mapRowToApp(row: SupabaseAppRow): AppItem {
  return {
    name: row.name,
    slug: row.slug,
    logo: row.name.charAt(0).toUpperCase(),
    logoImage: row.logo_url || "",
    category: row.category,
    description: row.short_description,
    fullDescription: row.full_description,
    website: row.website_url,
    xUrl: row.x_url,
    featured: row.featured,
    verified: row.verified ?? false,
    auditStatus: row.audit_status,
    riskLevel: row.risk_level,
    createdAt: new Date(row.created_at).getTime(),
  };
}

export default function Saved() {
  const { address, connected, connectWallet, connecting } = useWallet();
  const [apps, setApps] = useState<AppItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!address) return;

    async function fetchSaved() {
      setLoading(true);
      setError("");

      const appIds = await getFavoriteAppIds(address!);

      if (appIds.length === 0) {
        setApps([]);
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("apps")
        .select("*")
        .in("id", appIds)
        .eq("status", "approved");

      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      const rows = data as SupabaseAppRow[];
      const orderedApps = appIds
        .map((id) => rows.find((r) => r.id === id))
        .filter(Boolean)
        .map((r) => mapRowToApp(r!));

      setApps(orderedApps);
      setLoading(false);
    }

    fetchSaved();
  }, [address]);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Saved Apps</h1>
          <p className="mt-2 text-white/60">
            Apps you've bookmarked with your connected wallet.
          </p>
        </div>

        {!connected ? (
          <div className="flex flex-col items-center gap-6 rounded-3xl border border-white/10 bg-white/[0.04] px-8 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-orange-500/20 bg-orange-500/10 text-3xl">
              🔐
            </div>
            <div>
              <h2 className="text-xl font-semibold">Connect your wallet</h2>
              <p className="mt-2 text-sm text-white/55">
                Connect your Stacks wallet to see your saved apps.
              </p>
            </div>
            <button
              onClick={connectWallet}
              disabled={connecting}
              className="rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:opacity-50"
            >
              {connecting ? "Connecting…" : "Connect Wallet"}
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-300">
            Could not load saved apps: {error}
          </div>
        ) : apps.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] px-8 py-16 text-center">
            <div className="text-4xl">🔖</div>
            <div>
              <h2 className="text-xl font-semibold">No saved apps yet</h2>
              <p className="mt-2 text-sm text-white/55">
                Visit an app page and hit the Save button to bookmark it here.
              </p>
            </div>
            <Link
              to="/apps"
              className="rounded-full border border-orange-500/20 bg-orange-500/10 px-5 py-2 text-sm text-orange-300 transition hover:bg-orange-500 hover:text-white"
            >
              Browse Apps
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-white/40">
              {apps.length} saved app{apps.length !== 1 ? "s" : ""} · wallet{" "}
              <span className="font-mono text-white/60">
                {address!.slice(0, 8)}…{address!.slice(-6)}
              </span>
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {apps.map((app) => (
                <AppCard key={app.slug} app={app} />
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
