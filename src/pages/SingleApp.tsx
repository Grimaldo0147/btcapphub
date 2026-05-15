import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { trackView } from "../lib/trackView";
import { trackClick } from "../lib/trackClick";
import { useWallet } from "../context/WalletContext";
import { isFavorited, addFavorite, removeFavorite } from "../lib/favorites";

type AppRow = {
  id: number;
  name: string;
  slug: string;
  category: string;
  short_description: string;
  full_description: string;
  website_url: string;
  x_url: string;
  logo_url: string | null;
  audit_status: string;
  risk_level: string;
  featured: boolean;
  verified: boolean;
  builder_id: number | null;
  contract_address: string | null;
  contract_name: string | null;
  explorer_url: string | null;
  status: string;
  created_at: string;
};

type BuilderRow = {
  id: number;
  name: string;
  slug: string;
  bio: string | null;
  x_url: string | null;
  website_url: string | null;
  avatar_url: string | null;
};

function getRiskColor(riskLevel: string) {
  switch (riskLevel) {
    case "Low":
      return "text-green-300 border-green-500/20 bg-green-500/10";
    case "Medium":
      return "text-yellow-300 border-yellow-500/20 bg-yellow-500/10";
    case "High":
      return "text-red-300 border-red-500/20 bg-red-500/10";
    default:
      return "text-white/70 border-white/10 bg-white/5";
  }
}

function getAuditColor(auditStatus: string) {
  switch (auditStatus) {
    case "Audited":
      return "text-green-300 border-green-500/20 bg-green-500/10";
    case "Not Audited":
      return "text-red-300 border-red-500/20 bg-red-500/10";
    default:
      return "text-white/70 border-white/10 bg-white/5";
  }
}

type AppStats = {
  views: number;
  clicks: number;
  favorites: number;
};

function BuilderAvatar({
  name,
  avatarUrl,
}: {
  name: string;
  avatarUrl: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const show = !!avatarUrl && !failed;
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10">
      {show ? (
        <img
          src={avatarUrl!}
          alt={`${name} avatar`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-sm font-bold text-orange-300">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

export default function SingleApp() {
  const { slug } = useParams();
  const { address, connected, connectWallet } = useWallet();
  const [app, setApp] = useState<AppRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [stats, setStats] = useState<AppStats | null>(null);
  const [builder, setBuilder] = useState<BuilderRow | null>(null);

  useEffect(() => {
    async function fetchApp() {
      setLoading(true);
      setBuilder(null);

      const { data, error } = await supabase
        .from("apps")
        .select("*")
        .eq("slug", slug)
        .eq("status", "approved")
        .single();

      if (!error && data) {
        const row = data as AppRow;
        setApp(row);
        trackView(row.id);

        const promises: [
          ReturnType<typeof supabase.from>,
          ReturnType<typeof supabase.from>,
          Promise<{ data: BuilderRow | null } | null>,
        ] = [
          supabase
            .from("app_stats")
            .select("views, clicks")
            .eq("app_id", row.id)
            .maybeSingle(),
          supabase
            .from("favorites")
            .select("id", { count: "exact", head: true })
            .eq("app_id", row.id),
          row.builder_id
            ? supabase
                .from("builders")
                .select("id, name, slug, bio, x_url, website_url, avatar_url")
                .eq("id", row.builder_id)
                .maybeSingle()
            : Promise.resolve(null),
        ];

        const [statsRes, favsRes, builderRes] = await Promise.all(promises);

        setStats({
          views: (statsRes as { data: { views: number; clicks: number } | null }).data?.views ?? 0,
          clicks: (statsRes as { data: { views: number; clicks: number } | null }).data?.clicks ?? 0,
          favorites: (favsRes as { count: number | null }).count ?? 0,
        });

        if (builderRes && (builderRes as { data: BuilderRow | null }).data) {
          setBuilder((builderRes as { data: BuilderRow | null }).data);
        }
      } else {
        setApp(null);
      }

      setLoading(false);
    }

    if (slug) fetchApp();
  }, [slug]);

  useEffect(() => {
    if (!address || !app) return;
    isFavorited(address, app.id).then(setFavorited);
  }, [address, app]);

  const toggleFavorite = useCallback(async () => {
    if (!connected) {
      connectWallet();
      return;
    }
    if (!app || !address) return;
    setFavLoading(true);
    if (favorited) {
      await removeFavorite(address, app.id);
      setFavorited(false);
    } else {
      await addFavorite(address, app.id);
      setFavorited(true);
    }
    setFavLoading(false);
  }, [connected, connectWallet, app, address, favorited]);

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl px-6 py-16">
          <p className="text-white/70">Loading app...</p>
        </div>
      </Layout>
    );
  }

  if (!app) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl px-6 py-16">
          <h1 className="text-3xl font-bold">App not found</h1>
          <Link to="/apps" className="mt-6 inline-block text-orange-400">
            Back to apps
          </Link>
        </div>
      </Layout>
    );
  }

  const showImage = !!app.logo_url && !imageFailed;

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-6 py-16">
        <Link
          to="/apps"
          className="mb-8 inline-block text-sm text-orange-400 transition hover:text-orange-300"
        >
          ← Back to apps
        </Link>

        <div className="rounded-[32px] border border-white/10 bg-white/[0.04] p-8 shadow-[0_10px_50px_rgba(255,255,255,0.03)]">
          <div className="flex items-start gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-orange-500/20 bg-orange-500/10">
              {showImage ? (
                <img
                  src={app.logo_url!}
                  alt={`${app.name} logo`}
                  className="h-full w-full object-cover"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-orange-300">
                  {app.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-orange-300">
                  {app.category}
                </span>

                {app.featured && (
                  <span className="rounded-full border border-orange-500/30 bg-orange-500/20 px-3 py-1 text-xs text-orange-300">
                    ⭐ Featured
                  </span>
                )}

                {app.verified && (
                  <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                    ✓ Verified
                  </span>
                )}
              </div>

              <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">
                {app.name}
              </h1>

              <p className="mt-2 text-xs text-white/40">
                Added {new Date(app.created_at).toLocaleDateString()}
              </p>

              <p className="mt-4 text-lg text-white/80">
                {app.short_description}
              </p>

              <p className="mt-4 max-w-2xl text-base leading-8 text-white/72">
                {app.full_description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={app.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-400"
                  onClick={() => trackClick(app.id)}
                >
                  Open App →
                </a>

                <button
                  onClick={toggleFavorite}
                  disabled={favLoading}
                  title={
                    connected
                      ? favorited
                        ? "Remove from saved"
                        : "Save this app"
                      : "Connect wallet to save"
                  }
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition disabled:opacity-50 ${
                    favorited
                      ? "border-orange-500/50 bg-orange-500/20 text-orange-300 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                      : "border-white/10 bg-white/5 text-white/70 hover:border-orange-500/30 hover:text-orange-300"
                  }`}
                >
                  {favLoading ? (
                    <span className="animate-spin">⟳</span>
                  ) : favorited ? (
                    "🔖 Saved"
                  ) : (
                    "🔖 Save"
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-6">
            <h2 className="text-lg font-semibold">Trust Summary</h2>

            <div className="mt-4 flex flex-wrap gap-3">
              <span
                className={`rounded-full border px-4 py-2 text-sm ${getAuditColor(
                  app.audit_status
                )}`}
              >
                Audit: {app.audit_status}
              </span>

              <span
                className={`rounded-full border px-4 py-2 text-sm ${getRiskColor(
                  app.risk_level
                )}`}
              >
                Risk: {app.risk_level}
              </span>
            </div>

            <p className="mt-4 text-sm leading-6 text-white/55">
              These signals help you quickly evaluate risk before interacting.
              Always verify contracts and do your own research.
            </p>
          </div>

          <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">On-chain Activity</h2>
                <p className="mt-1 text-xs text-white/35">
                  Verified contract information
                </p>
              </div>
              <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-300">
                ⛓ On-chain
              </span>
            </div>

            {app.contract_address ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-3">
                      {app.contract_name && (
                        <div>
                          <span className="text-xs uppercase tracking-wide text-white/35">
                            Contract Name
                          </span>
                          <p className="mt-1 font-medium text-white">
                            {app.contract_name}
                          </p>
                        </div>
                      )}
                      <div>
                        <span className="text-xs uppercase tracking-wide text-white/35">
                          Contract Address
                        </span>
                        <p className="mt-1 break-all font-mono text-sm text-orange-300">
                          {app.contract_address}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs uppercase tracking-wide text-white/35">
                          Last Activity
                        </span>
                        <p className="mt-1 text-sm text-white/50 italic">
                          On-chain data coming soon
                        </p>
                      </div>
                    </div>

                    {app.explorer_url && (
                      <a
                        href={app.explorer_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm font-medium text-orange-300 transition hover:bg-orange-500/20 hover:text-orange-200"
                      >
                        View on Explorer ↗
                      </a>
                    )}
                  </div>
                </div>

                <p className="text-xs leading-5 text-white/35">
                  This contract address has been verified by the BTCAppHub team.
                  Always confirm addresses independently before interacting.
                </p>
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-8 text-center">
                <span className="text-2xl opacity-50">⛓</span>
                <p className="text-sm text-white/40">
                  No verified contract added yet.
                </p>
              </div>
            )}
          </div>

          {stats !== null && (
            <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-6">
              <h2 className="text-lg font-semibold">App Activity</h2>
              <p className="mt-1 text-xs text-white/35">Live engagement stats</p>

              <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
                <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-4 text-center sm:px-4">
                  <span className="text-xl sm:text-2xl">👁️</span>
                  <span className="text-lg font-bold text-white sm:text-2xl">
                    {stats.views.toLocaleString()}
                  </span>
                  <span className="text-[11px] uppercase tracking-wide text-white/40 sm:text-xs">
                    Views
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-orange-500/15 bg-orange-500/[0.05] px-3 py-4 text-center sm:px-4">
                  <span className="text-xl sm:text-2xl">🖱️</span>
                  <span className="text-lg font-bold text-orange-300 sm:text-2xl">
                    {stats.clicks.toLocaleString()}
                  </span>
                  <span className="text-[11px] uppercase tracking-wide text-white/40 sm:text-xs">
                    Clicks
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-blue-500/15 bg-blue-500/[0.05] px-3 py-4 text-center sm:px-4">
                  <span className="text-xl sm:text-2xl">🔖</span>
                  <span className="text-lg font-bold text-blue-300 sm:text-2xl">
                    {stats.favorites.toLocaleString()}
                  </span>
                  <span className="text-[11px] uppercase tracking-wide text-white/40 sm:text-xs">
                    Saves
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-6">
            <h2 className="text-lg font-semibold">Official Links</h2>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={app.website_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-orange-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-orange-400"
                onClick={() => trackClick(app.id)}
              >
                Visit Website
              </a>

              <a
                href={app.x_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-white transition hover:border-orange-400 hover:text-orange-300"
              >
                View on X
              </a>
            </div>
          </div>

          {builder && (
            <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-6">
              <h2 className="mb-4 text-lg font-semibold">Built by</h2>
              <div className="flex items-start gap-4">
                <BuilderAvatar name={builder.name} avatarUrl={builder.avatar_url} />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/builders/${builder.slug}`}
                    className="text-base font-semibold text-white transition hover:text-orange-300"
                  >
                    {builder.name}
                  </Link>
                  {builder.bio && (
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-white/55">
                      {builder.bio}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={`/builders/${builder.slug}`}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 transition hover:border-orange-400/30 hover:text-orange-300"
                    >
                      View profile →
                    </Link>
                    {builder.website_url && (
                      <a
                        href={builder.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 transition hover:border-orange-400/30 hover:text-orange-300"
                      >
                        🌐 Website
                      </a>
                    )}
                    {builder.x_url && (
                      <a
                        href={builder.x_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 transition hover:border-orange-400/30 hover:text-orange-300"
                      >
                        𝕏 X / Twitter
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-12">
            <h2 className="mb-4 text-xl font-semibold">
              More in {app.category}
            </h2>

            <Link
              to={`/apps`}
              className="text-sm text-orange-400 hover:underline"
            >
              View more →
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
