import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

type AppRow = {
  id: number;
  name: string;
  slug: string;
  category: string;
  short_description: string;
  website_url: string;
  logo_url: string | null;
  audit_status: "Audited" | "Not Audited" | "Unknown";
  risk_level: "Low" | "Medium" | "High" | "Unknown";
  featured: boolean;
  verified: boolean;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

function getRiskStyle(level: string) {
  switch (level) {
    case "Low":
      return "text-green-300 border-green-500/25 bg-green-500/10";
    case "Medium":
      return "text-yellow-300 border-yellow-500/25 bg-yellow-500/10";
    case "High":
      return "text-red-300 border-red-500/25 bg-red-500/10";
    default:
      return "text-white/50 border-white/10 bg-white/5";
  }
}

function getAuditStyle(status: string) {
  switch (status) {
    case "Audited":
      return "text-green-300 border-green-500/25 bg-green-500/10";
    case "Not Audited":
      return "text-red-300 border-red-500/25 bg-red-500/10";
    default:
      return "text-white/50 border-white/10 bg-white/5";
  }
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function AppLogo({ app }: { app: AppRow }) {
  const [failed, setFailed] = useState(false);
  const show = !!app.logo_url && !failed;
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10 sm:h-16 sm:w-16">
      {show ? (
        <img
          src={app.logo_url!}
          alt={`${app.name} logo`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-lg font-bold text-orange-300 sm:text-xl">
          {app.name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function RecentAppCard({ app, index }: { app: AppRow; index: number }) {
  return (
    <div className="group flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-orange-400/25 hover:bg-white/[0.06] sm:flex-row sm:items-start">
      {/* Rank + Logo */}
      <div className="flex items-center gap-4 sm:flex-col sm:items-center sm:gap-2">
        <span className="w-6 text-center text-sm font-bold text-white/20">
          {index + 1}
        </span>
        <AppLogo app={app} />
      </div>

      {/* Body */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-white sm:text-lg">
            {app.name}
          </h2>

          {app.verified && (
            <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
              ✓ Verified
            </span>
          )}

          <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs text-orange-300">
            {app.category}
          </span>
        </div>

        <p className="mt-1.5 text-sm leading-6 text-white/60">
          {app.short_description}
        </p>

        {/* Trust badges + date */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs ${getAuditStyle(app.audit_status)}`}
          >
            {app.audit_status}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs ${getRiskStyle(app.risk_level)}`}
          >
            Risk: {app.risk_level}
          </span>
          <span className="text-xs text-white/30">
            🕐 {timeAgo(app.created_at)} ·{" "}
            {new Date(app.created_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Action */}
      <div className="shrink-0 self-start sm:self-center">
        <Link
          to={`/apps/${app.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-white/75 transition hover:border-orange-400/40 hover:text-orange-300 group-hover:border-orange-400/40"
        >
          View app →
        </Link>
      </div>
    </div>
  );
}

const PAGE_SIZE = 20;

export default function RecentlyAdded() {
  const [apps, setApps] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  async function fetchPage(pageIndex: number, append: boolean) {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError("");

    const from = pageIndex * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, error: fetchError } = await supabase
      .from("apps")
      .select(
        "id,name,slug,category,short_description,website_url,logo_url,audit_status,risk_level,featured,verified,status,created_at"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .range(from, to);

    if (fetchError) {
      setError(fetchError.message);
    } else {
      const rows = (data as AppRow[]) ?? [];
      setApps((prev) => (append ? [...prev, ...rows] : rows));
      setHasMore(rows.length === PAGE_SIZE);
    }

    if (append) setLoadingMore(false);
    else setLoading(false);
  }

  useEffect(() => {
    fetchPage(0, false);
  }, []);

  function loadMore() {
    const next = page + 1;
    setPage(next);
    fetchPage(next, true);
  }

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-6 py-16">
        {/* Header */}
        <div className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-white/50">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
            Live feed
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">🆕 Recently Added</h1>
          <p className="mt-2 text-white/55">
            The newest apps in the BTCAppHub directory, sorted by date added.
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-300">
            Could not load apps: {error}
          </div>
        ) : apps.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] px-8 py-16 text-center">
            <div className="text-4xl">🔭</div>
            <h2 className="text-xl font-semibold">No apps yet</h2>
            <p className="text-sm text-white/50">
              Be the first to submit one.
            </p>
            <Link
              to="/submit"
              className="rounded-full border border-orange-500/20 bg-orange-500/10 px-5 py-2 text-sm text-orange-300 transition hover:bg-orange-500 hover:text-white"
            >
              Submit App
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-white/35">
              Showing {apps.length} app{apps.length !== 1 ? "s" : ""}
            </p>

            <div className="space-y-4">
              {apps.map((app, i) => (
                <RecentAppCard key={app.id} app={app} index={i} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 flex justify-center">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-full border border-white/10 bg-white/5 px-8 py-3 text-sm font-medium text-white/70 transition hover:border-orange-400/30 hover:text-orange-300 disabled:opacity-50"
                >
                  {loadingMore ? "Loading…" : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
