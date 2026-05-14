import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import AppCard from "../components/AppCard";
import { defaultApps } from "../data/apps";
import { AppItem } from "../types";
import { supabase } from "../lib/supabase";

const categories = [
  "All",
  "DeFi",
  "Wallets",
  "NFTs",
  "Gaming",
  "Infrastructure",
  "Analytics",
  "Education",
  "Developer Tools",
];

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

export default function Apps() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [apps, setApps] = useState<AppItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchApps() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("apps")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
        setApps(defaultApps);
        setLoading(false);
        return;
      }

      const mappedApps = (data as SupabaseAppRow[]).map(mapRowToApp);
      setApps(mappedApps.length > 0 ? mappedApps : defaultApps);
      setLoading(false);
    }

    fetchApps();
  }, []);

  const filtered = useMemo(() => {
    return apps.filter((app) => {
      const matchCategory = category === "All" || app.category === category;

      const q = search.trim().toLowerCase();
      const matchSearch =
        q === "" ||
        app.name.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q);

      const matchVerified = !verifiedOnly || app.verified === true;

      return matchCategory && matchSearch && matchVerified;
    });
  }, [search, category, verifiedOnly, apps]);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Apps</h1>
          <p className="mt-2 text-white/68">
            Browse apps in the BTCAppHub directory.
          </p>
          <p className="mt-2 text-sm text-orange-300">
            Total: {apps.length} | Showing: {filtered.length}
          </p>
          {error ? (
            <p className="mt-2 text-sm text-red-300">
              Could not load Supabase apps. Showing fallback data.
            </p>
          ) : null}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
          <input
            placeholder="Search apps..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35"
          />

          <div className="mt-4 flex flex-wrap gap-3">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  c === category
                    ? "bg-orange-500 text-white hover:bg-orange-400"
                    : "border border-white/10 bg-white/5 text-white/75 hover:border-orange-400/30 hover:text-orange-300"
                }`}
              >
                {c}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                verifiedOnly
                  ? "border border-blue-500/60 bg-blue-500/20 text-blue-300"
                  : "border border-blue-500/20 bg-blue-500/5 text-blue-300/60 hover:border-blue-500/40 hover:text-blue-300"
              }`}
            >
              ✓ Verified
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-white/70">
            Loading apps...
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.length > 0 ? (
              filtered.map((app) => <AppCard key={app.slug} app={app} />)
            ) : (
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-white/70">
                No apps found.
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}