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
  verified: boolean;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

type AppStat = {
  app_id: number;
  views: number;
  clicks: number;
  updated_at: string;
};

type AppEntry = {
  app: AppItem;
  dbId: number;
  views: number;
  clicks: number;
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

function AppLogo({ app, size = "md" }: { app: AppItem; size?: "sm" | "md" | "lg" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = !!app.logoImage && !imageFailed;

  const sizeClasses = {
    sm: "h-10 w-10 rounded-xl text-xs",
    md: "h-14 w-14 rounded-2xl text-base",
    lg: "h-20 w-20 rounded-3xl text-2xl",
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-orange-500/20 bg-orange-500/10 ${sizeClasses[size]}`}
    >
      {showImage ? (
        <img
          src={app.logoImage}
          alt={`${app.name} logo`}
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="font-bold text-orange-300">
          {app.logo || app.name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function TrendingCard({ app, views }: { app: AppItem; views: number }) {
  return (
    <div className="rounded-3xl border border-orange-500/20 bg-gradient-to-br from-orange-500/[0.08] to-white/[0.03] p-5 transition hover:border-orange-400/40">
      <div className="flex items-start gap-4">
        <AppLogo app={app} size="md" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs text-orange-300">
              🔥 Trending
            </span>
            <span className="text-xs text-white/45">{app.category}</span>
          </div>

          <h3 className="mt-3 text-xl font-semibold">{app.name}</h3>
          <p className="mt-2 text-sm leading-6 text-white/68">
            {app.description}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <Link
              to={`/apps/${app.slug}`}
              className="inline-flex items-center text-sm font-medium text-orange-400 hover:text-orange-300"
            >
              Explore →
            </Link>
            {views > 0 && (
              <span className="text-xs text-white/35">{views.toLocaleString()} views</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RisingCard({ app, views }: { app: AppItem; views: number }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-orange-400/30 hover:bg-white/[0.06]">
      <div className="flex items-start gap-4">
        <AppLogo app={app} size="md" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs text-green-300">
              🚀 Rising
            </span>
            <span className="text-xs text-white/45">{app.category}</span>
          </div>

          <h3 className="mt-3 text-xl font-semibold">{app.name}</h3>
          <p className="mt-2 text-sm leading-6 text-white/68">
            {app.description}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <Link
              to={`/apps/${app.slug}`}
              className="inline-flex items-center text-sm font-medium text-orange-400 hover:text-orange-300"
            >
              Explore →
            </Link>
            {views > 0 && (
              <span className="text-xs text-white/35">{views.toLocaleString()} views</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MostViewedRow({ app, rank, views }: { app: AppItem; rank: number; views: number }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-orange-400/20 hover:bg-white/[0.05]">
      <span className="w-6 shrink-0 text-center text-sm font-bold text-white/30">
        {rank}
      </span>

      <AppLogo app={app} size="sm" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-base font-semibold">{app.name}</h3>
          <span className="rounded-full bg-white/5 px-2 py-1 text-[11px] text-white/55">
            {app.category}
          </span>
        </div>
        <p className="mt-1 truncate text-sm text-white/60">{app.description}</p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        {views > 0 && (
          <span className="flex items-center gap-1 text-xs text-orange-400">
            📈 {views.toLocaleString()}
          </span>
        )}
        <Link
          to={`/apps/${app.slug}`}
          className="text-sm font-medium text-white/60 hover:text-orange-300"
        >
          View
        </Link>
      </div>
    </div>
  );
}

export default function Home() {
  const [entries, setEntries] = useState<AppEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAll() {
      setLoading(true);
      setError("");

      const [appsResult, statsResult] = await Promise.all([
        supabase
          .from("apps")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false }),
        supabase
          .from("app_stats")
          .select("app_id, views, clicks, updated_at"),
      ]);

      if (appsResult.error) {
        setError(appsResult.error.message);
        setEntries(
          defaultApps.map((app) => ({ app, dbId: 0, views: 0 }))
        );
        setLoading(false);
        return;
      }

      const rows = (appsResult.data as SupabaseAppRow[]);
      const stats = (statsResult.data as AppStat[]) ?? [];

      const statsByIdViews = new Map<number, number>();
      const statsByIdClicks = new Map<number, number>();
      stats.forEach((s) => {
        statsByIdViews.set(s.app_id, s.views ?? 0);
        statsByIdClicks.set(s.app_id, s.clicks ?? 0);
      });

      const mapped: AppEntry[] = rows.map((row) => ({
        app: mapRowToApp(row),
        dbId: row.id,
        views: statsByIdViews.get(row.id) ?? 0,
        clicks: statsByIdClicks.get(row.id) ?? 0,
      }));

      setEntries(mapped.length > 0 ? mapped : defaultApps.map((app) => ({ app, dbId: 0, views: 0, clicks: 0 })));
      setLoading(false);
    }

    fetchAll();
  }, []);

  const apps = useMemo(() => entries.map((e) => e.app), [entries]);

  const trendingToday = useMemo(() => {
    return [...entries]
      .sort((a, b) => {
        if (b.clicks !== a.clicks) return b.clicks - a.clicks;
        return b.views - a.views;
      })
      .slice(0, 3);
  }, [entries]);

  const newAndRising = useMemo(() => {
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recent = entries.filter((e) => e.app.createdAt > thirtyDaysAgo);
    const pool = recent.length >= 3 ? recent : [...entries];
    return [...pool]
      .sort((a, b) => {
        if (b.views !== a.views) return b.views - a.views;
        return b.app.createdAt - a.app.createdAt;
      })
      .slice(0, 3);
  }, [entries]);

  const mostViewed = useMemo(() => {
    return [...entries]
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);
  }, [entries]);

  const featured = useMemo(() => {
    return apps.filter((app) => app.featured).slice(0, 3);
  }, [apps]);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-20">
        {/* Hero */}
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

        {/* Value Props */}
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
            Could not load Supabase data. Showing fallback apps.
          </div>
        ) : null}

        {loading ? (
          <div className="mt-10 space-y-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]"
              />
            ))}
          </div>
        ) : (
          <>
            {/* 🔥 Trending Today */}
            {trendingToday.length > 0 && (
              <section className="mt-16">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">🔥 Trending Today</h2>
                    <p className="mt-1 text-sm text-white/55">
                      Apps getting the most attention right now.
                    </p>
                  </div>
                  <Link to="/apps" className="text-sm text-orange-400 hover:underline">
                    View all
                  </Link>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {trendingToday.map(({ app, views }) => (
                    <TrendingCard key={app.slug} app={app} views={views} />
                  ))}
                </div>
              </section>
            )}

            {/* 🚀 New & Rising */}
            {newAndRising.length > 0 && (
              <section className="mt-16">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">🚀 New & Rising</h2>
                    <p className="mt-1 text-sm text-white/55">
                      Fresh apps with growing momentum.
                    </p>
                  </div>
                  <Link to="/apps" className="text-sm text-orange-400 hover:underline">
                    View all
                  </Link>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {newAndRising.map(({ app, views }) => (
                    <RisingCard key={app.slug} app={app} views={views} />
                  ))}
                </div>
              </section>
            )}

            {/* 📈 Most Viewed */}
            {mostViewed.length > 0 && (
              <section className="mt-16">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">📈 Most Viewed</h2>
                    <p className="mt-1 text-sm text-white/55">
                      The most-visited apps in the directory.
                    </p>
                  </div>
                  <Link to="/apps" className="text-sm text-orange-400 hover:underline">
                    View all
                  </Link>
                </div>

                <div className="grid gap-4">
                  {mostViewed.map(({ app, views }, index) => (
                    <MostViewedRow
                      key={app.slug}
                      app={app}
                      rank={index + 1}
                      views={views}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* ⭐ Featured */}
            {featured.length > 0 && (
              <section className="mt-16">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">⭐ Featured</h2>
                    <p className="mt-1 text-sm text-white/55">
                      Curated picks worth exploring first.
                    </p>
                  </div>
                  <Link to="/apps" className="text-sm text-orange-400 hover:underline">
                    View all
                  </Link>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featured.map((app) => (
                    <AppCard key={app.slug} app={app} />
                  ))}
                </div>
              </section>
            )}

            {/* 🆕 Recently Added CTA */}
            <section className="mt-16">
              <Link
                to="/recently-added"
                className="group flex items-center justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-orange-400/25 hover:bg-white/[0.06]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-2xl">
                    🆕
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Recently Added</h3>
                    <p className="mt-0.5 text-sm text-white/50">
                      See the newest apps added to the directory, sorted by date.
                    </p>
                  </div>
                </div>
                <span className="text-sm text-orange-400 transition group-hover:text-orange-300">
                  View feed →
                </span>
              </Link>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
