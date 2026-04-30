import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import AppCard from "../components/AppCard";
import { defaultApps } from "../data/apps";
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
    auditStatus: row.audit_status,
    riskLevel: row.risk_level,
    createdAt: new Date(row.created_at).getTime(),
  };
}

function TrendingCard({ app }: { app: AppItem }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = !!app.logoImage && !imageFailed;

  return (
    <div className="rounded-3xl border border-orange-500/20 bg-gradient-to-br from-orange-500/[0.08] to-white/[0.03] p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10">
          {showImage ? (
            <img
              src={app.logoImage}
              alt={`${app.name} logo`}
              className="h-full w-full object-cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className="text-base font-bold text-orange-300">
              {app.logo || app.name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs text-orange-300">
              Hot now
            </span>
            <span className="text-xs text-white/45">{app.category}</span>
          </div>

          <h3 className="mt-3 text-xl font-semibold">{app.name}</h3>
          <p className="mt-2 text-sm leading-6 text-white/68">
            {app.description}
          </p>

          <Link
            to={`/apps/${app.slug}`}
            className="mt-4 inline-flex items-center text-sm font-medium text-orange-400 hover:text-orange-300"
          >
            Explore →
          </Link>
        </div>
      </div>
    </div>
  );
}

function RecentRow({ app }: { app: AppItem }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = !!app.logoImage && !imageFailed;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-orange-400/20 hover:bg-white/[0.05]">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10">
        {showImage ? (
          <img
            src={app.logoImage}
            alt={`${app.name} logo`}
            className="h-full w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="text-sm font-bold text-orange-300">
            {app.logo || app.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-base font-semibold">{app.name}</h3>
          <span className="rounded-full bg-white/5 px-2 py-1 text-[11px] text-white/55">
            {app.category}
          </span>
        </div>
        <p className="mt-1 truncate text-sm text-white/60">{app.description}</p>
      </div>

      <Link
        to={`/apps/${app.slug}`}
        className="shrink-0 text-sm font-medium text-orange-400 hover:text-orange-300"
      >
        View
      </Link>
    </div>
  );
}

export default function Home() {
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

  const trending = useMemo(() => {
    return [...apps].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);
  }, [apps]);

  const featured = useMemo(() => {
    return apps.filter((app) => app.featured).slice(0, 3);
  }, [apps]);

  const recent = useMemo(() => {
    return [...apps].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  }, [apps]);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-20">
        <section className="relative overflow-hidden rounded-[32px] border border-orange-500/15 bg-gradient-to-br from-orange-500/[0.08] via-white/[0.03] to-transparent px-8 py-16 text-center shadow-[0_20px_80px_rgba(249,115,22,0.08)]">
          <div className="mx-auto mb-5 inline-flex rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-orange-300">
            Stacks Ecosystem Discovery
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
            Discover Trusted Apps on Bitcoin
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
            BTCAppHub helps you find, evaluate, and explore apps on Bitcoin —
            with built-in trust signals like risk levels and audit status.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/apps"
              className="rounded-full bg-orange-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-orange-400"
            >
              Explore Apps
            </Link>

            <Link
              to="/submit"
              className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium transition hover:border-orange-400 hover:text-orange-300"
            >
              Submit App
            </Link>
          </div>
        </section>

        <section className="mt-14 grid gap-6 sm:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-lg font-semibold">🔍 Discover</h3>
            <p className="mt-3 text-sm leading-6 text-white/68">
              Explore apps in the Stacks ecosystem in one place.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-lg font-semibold">🛡️ Evaluate</h3>
            <p className="mt-3 text-sm leading-6 text-white/68">
              See audit status and risk level before using any app.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-lg font-semibold">🚀 Submit</h3>
            <p className="mt-3 text-sm leading-6 text-white/68">
              Builders can list their apps and reach new users instantly.
            </p>
          </div>
        </section>

        {error ? (
          <div className="mt-10 rounded-3xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            Could not load Supabase homepage data. Showing fallback apps.
          </div>
        ) : null}

        {loading ? (
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-white/70">
            Loading homepage...
          </div>
        ) : (
          <>
            {trending.length > 0 ? (
              <section className="mt-16">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">🔥 Trending</h2>
                    <p className="mt-1 text-sm text-white/55">
                      New and active apps getting attention now.
                    </p>
                  </div>
                  <Link
                    to="/apps"
                    className="text-sm text-orange-400 hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                  {trending.map((app) => (
                    <TrendingCard key={app.slug} app={app} />
                  ))}
                </div>
              </section>
            ) : null}

            {featured.length > 0 ? (
              <section className="mt-16">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">⭐ Featured</h2>
                    <p className="mt-1 text-sm text-white/55">
                      Curated picks worth exploring first.
                    </p>
                  </div>
                  <Link
                    to="/apps"
                    className="text-sm text-orange-400 hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featured.map((app) => (
                    <AppCard key={app.slug} app={app} />
                  ))}
                </div>
              </section>
            ) : null}

            {recent.length > 0 ? (
              <section className="mt-16">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">🆕 Recently Added</h2>
                    <p className="mt-1 text-sm text-white/55">
                      Fresh additions to the BTCAppHub directory.
                    </p>
                  </div>
                  <Link
                    to="/apps"
                    className="text-sm text-orange-400 hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="grid gap-4">
                  {recent.map((app) => (
                    <RecentRow key={app.slug} app={app} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </div>
    </Layout>
  );
}