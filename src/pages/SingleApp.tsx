import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { trackView } from "../lib/trackView";
import { trackClick } from "../lib/trackClick";
import { useWallet } from "../context/WalletContext";
import { isFavorited, addFavorite, removeFavorite } from "../lib/favorites";
import { getTxExplorerUrl } from "../lib/stacksContract";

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
  contract_registered: boolean | null;
  registry_txid: string | null;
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

type HiroTx = {
  tx_id: string;
  tx_type: string;
  tx_status: string;
  burn_block_time_iso: string | null;
};

type AppReview = {
  id: number;
  app_id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  status: string;
  created_at: string;
};

function StarRow({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "lg";
}) {
  const px = size === "lg" ? "text-lg" : "text-sm";
  return (
    <span className={`inline-flex gap-0.5 ${px}`} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rating ? "text-orange-400" : "text-white/15"}>
          ★
        </span>
      ))}
    </span>
  );
}

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <span className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
          className={`text-2xl leading-none transition-colors ${
            n <= (hovered || value) ? "text-orange-400" : "text-white/20"
          }`}
          aria-label={`Rate ${n} star${n !== 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}

function shortenTxId(id: string): string {
  if (id.length <= 20) return id;
  const clean = id.startsWith("0x") ? id : `0x${id}`;
  return `${clean.slice(0, 10)}…${clean.slice(-6)}`;
}

function formatTxType(type: string): string {
  switch (type) {
    case "contract_call":
      return "Contract Call";
    case "token_transfer":
      return "Token Transfer";
    case "smart_contract":
      return "Contract Deploy";
    case "coinbase":
      return "Coinbase";
    default:
      return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
}

function getTxStatusStyle(status: string): { label: string; cls: string } {
  switch (status) {
    case "success":
      return {
        label: "Success",
        cls: "border-green-500/25 bg-green-500/10 text-green-400",
      };
    case "abort_by_response":
    case "abort_by_post_condition":
      return {
        label: "Aborted",
        cls: "border-red-500/25 bg-red-500/10 text-red-400",
      };
    case "pending":
      return {
        label: "Pending",
        cls: "border-yellow-500/25 bg-yellow-500/10 text-yellow-400",
      };
    default:
      return {
        label: status,
        cls: "border-white/10 bg-white/5 text-white/50",
      };
  }
}

function formatTxTime(iso: string | null): string {
  if (!iso) return "Unknown";
  const d = new Date(iso);
  const now = Date.now();
  const diff = Math.floor((now - d.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

type TrustSignal = { label: string; points: number; earned: boolean };

function computeTrustScore(
  app: {
    verified: boolean;
    audit_status: string;
    risk_level: string;
    contract_address: string | null;
  },
  hasOnchainActivity: boolean
): { score: number; label: string; labelColor: string; scoreColor: string; signals: TrustSignal[] } {
  const signals: TrustSignal[] = [
    {
      label: "Verified app",
      points: 25,
      earned: app.verified,
    },
    {
      label: "Audited",
      points: 25,
      earned: app.audit_status === "Audited",
    },
    {
      label: `Risk level: ${app.risk_level}`,
      points: app.risk_level === "Low" ? 20 : app.risk_level === "Medium" ? 10 : 0,
      earned: app.risk_level === "Low" || app.risk_level === "Medium",
    },
    {
      label: "Verified contract address",
      points: 15,
      earned: !!app.contract_address,
    },
    {
      label: "Recent on-chain activity",
      points: 15,
      earned: hasOnchainActivity,
    },
  ];

  const score = signals.reduce((sum, s) => sum + (s.earned ? s.points : 0), 0);

  let label: string;
  let labelColor: string;
  let scoreColor: string;
  if (score >= 80) {
    label = "Strong";
    labelColor = "text-green-400";
    scoreColor = "text-green-400";
  } else if (score >= 50) {
    label = "Moderate";
    labelColor = "text-orange-300";
    scoreColor = "text-orange-300";
  } else {
    label = "Needs Review";
    labelColor = "text-red-400";
    scoreColor = "text-red-400";
  }

  return { score, label, labelColor, scoreColor, signals };
}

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
  const [onchainTxs, setOnchainTxs] = useState<HiroTx[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState(false);
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [formName, setFormName] = useState("");
  const [formRating, setFormRating] = useState(0);
  const [formComment, setFormComment] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");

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

  useEffect(() => {
    if (!app?.contract_address) {
      setOnchainTxs([]);
      return;
    }
    setTxLoading(true);
    setTxError(false);
    setOnchainTxs([]);

    fetch(
      `https://api.hiro.so/extended/v1/address/${encodeURIComponent(
        app.contract_address
      )}/transactions?limit=5`
    )
      .then((r) => {
        if (!r.ok) throw new Error(`Hiro API ${r.status}`);
        return r.json() as Promise<{ results: HiroTx[] }>;
      })
      .then((json) => {
        setOnchainTxs(json.results ?? []);
        setTxLoading(false);
      })
      .catch(() => {
        setTxError(true);
        setTxLoading(false);
      });
  }, [app?.contract_address]);

  useEffect(() => {
    if (!app?.id) return;
    setReviewsLoading(true);
    supabase
      .from("app_reviews")
      .select("*")
      .eq("app_id", app.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setReviews((data as AppReview[]) ?? []);
        setReviewsLoading(false);
      });
  }, [app?.id]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!formRating) {
      setFormError("Please select a rating.");
      return;
    }
    if (!formName.trim()) {
      setFormError("Please enter your name.");
      return;
    }
    if (!formComment.trim()) {
      setFormError("Please write a comment.");
      return;
    }
    setFormSubmitting(true);
    setFormError("");
    const { error } = await supabase.from("app_reviews").insert({
      app_id: app!.id,
      reviewer_name: formName.trim(),
      rating: formRating,
      comment: formComment.trim(),
      status: "pending",
    });
    setFormSubmitting(false);
    if (error) {
      setFormError("Could not submit your review. Please try again.");
    } else {
      setFormSuccess(true);
      setFormName("");
      setFormRating(0);
      setFormComment("");
    }
  }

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

          {(() => {
            const trust = computeTrustScore(app, onchainTxs.length > 0);
            const pct = trust.score;
            const trackColor =
              trust.score >= 80
                ? "#4ade80"
                : trust.score >= 50
                  ? "#fb923c"
                  : "#f87171";
            return (
              <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">Trust Score</h2>
                    <p className="mt-1 text-xs text-white/35">
                      Calculated from verified signals
                    </p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-4xl font-bold tabular-nums ${trust.scoreColor}`}>
                      {trust.score}
                    </span>
                    <span className={`text-xs font-semibold ${trust.labelColor}`}>
                      {trust.label}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: trackColor,
                    }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-white/25">
                  <span>0</span>
                  <span>50</span>
                  <span>100</span>
                </div>

                {/* Signal breakdown */}
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {trust.signals.map((s) => (
                    <div
                      key={s.label}
                      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 ${
                        s.earned
                          ? "border-green-500/20 bg-green-500/[0.06]"
                          : "border-white/8 bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm">
                          {s.earned ? "✓" : "○"}
                        </span>
                        <span
                          className={`truncate text-xs ${
                            s.earned ? "text-white/80" : "text-white/35"
                          }`}
                        >
                          {s.label}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 text-xs font-semibold tabular-nums ${
                          s.earned ? "text-green-400" : "text-white/20"
                        }`}
                      >
                        +{s.points}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-[11px] leading-5 text-white/30">
                  Trust Score is informational only and not financial advice.
                  Always do your own research before interacting with any
                  protocol.
                </p>
              </div>
            );
          })()}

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

            {/* Registry registration txid */}
            {(app.contract_registered || app.registry_txid) && (
              <div className="mt-4 rounded-2xl border border-green-500/20 bg-green-500/[0.05] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">✓</span>
                      <span className="text-sm font-semibold text-green-300">
                        On-chain Registered
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/40">
                      Anchored to Stacks via the BTCAppHub registry contract
                    </p>
                    {app.registry_txid && (
                      <div className="mt-2">
                        <span className="text-xs uppercase tracking-wide text-white/35">
                          Transaction ID
                        </span>
                        <p className="mt-0.5 break-all font-mono text-xs text-white/60">
                          {app.registry_txid}
                        </p>
                      </div>
                    )}
                  </div>
                  {app.registry_txid && (
                    <a
                      href={getTxExplorerUrl(app.registry_txid)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm font-medium text-green-300 transition hover:bg-green-500/20"
                    >
                      View Tx ↗
                    </a>
                  )}
                </div>
              </div>
            )}

            {app.contract_address ? (
              <div className="mt-5 space-y-4">
                {/* Contract identity tile */}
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

                {/* Live transactions */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-white/70">
                    Recent Transactions
                  </h3>

                  {txLoading ? (
                    <div className="space-y-2">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="h-14 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
                        />
                      ))}
                    </div>
                  ) : txError ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-red-500/15 bg-red-500/5 px-4 py-3">
                      <span className="text-base">⚠️</span>
                      <p className="text-sm text-red-400/80">
                        Could not load on-chain activity. Hiro API may be
                        unavailable.
                      </p>
                    </div>
                  ) : onchainTxs.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-6 text-center">
                      <span className="text-xl opacity-40">📭</span>
                      <p className="text-sm text-white/40">
                        No recent activity found.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {onchainTxs.map((tx) => {
                        const status = getTxStatusStyle(tx.tx_status);
                        const explorerBase =
                          "https://explorer.hiro.so/txid/";
                        const txUrl = `${explorerBase}${tx.tx_id}?chain=mainnet`;
                        return (
                          <a
                            key={tx.tx_id}
                            href={txUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition hover:border-orange-400/25 hover:bg-white/[0.05]"
                          >
                            <div className="flex min-w-0 flex-col gap-1">
                              <span className="font-mono text-xs text-orange-300/90">
                                {shortenTxId(tx.tx_id)}
                              </span>
                              <span className="text-xs text-white/45">
                                {formatTxType(tx.tx_type)}
                              </span>
                            </div>

                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${status.cls}`}
                              >
                                {status.label}
                              </span>
                              <span className="text-[11px] text-white/35">
                                {formatTxTime(tx.burn_block_time_iso)}
                              </span>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="text-xs leading-5 text-white/35">
                  This contract address has been verified by the BTCAppHub
                  team. Always confirm addresses independently before
                  interacting.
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

          {/* Community Reviews */}
          <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-6">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Community Reviews</h2>
                <p className="mt-1 text-xs text-white/35">
                  Based on approved community submissions
                </p>
              </div>

              {reviews.length > 0 && (() => {
                const avg =
                  reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
                return (
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-3xl font-bold text-orange-300">
                      {avg.toFixed(1)}
                    </span>
                    <StarRow rating={Math.round(avg)} size="lg" />
                    <span className="text-xs text-white/35">
                      {reviews.length} review{reviews.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Review list */}
            <div className="mt-6">
              {reviewsLoading ? (
                <div className="space-y-3">
                  {[...Array(2)].map((_, i) => (
                    <div
                      key={i}
                      className="h-20 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
                    />
                  ))}
                </div>
              ) : reviews.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-8 text-center">
                  <span className="text-2xl opacity-40">💬</span>
                  <p className="text-sm text-white/40">
                    No approved reviews yet. Be the first!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-sm font-bold text-orange-300">
                            {r.reviewer_name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-semibold text-white">
                            {r.reviewer_name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <StarRow rating={r.rating} />
                          <span className="text-xs text-white/30">
                            {new Date(r.created_at).toLocaleDateString(
                              undefined,
                              { month: "short", day: "numeric", year: "numeric" }
                            )}
                          </span>
                        </div>
                      </div>
                      {r.comment && (
                        <p className="mt-3 text-sm leading-6 text-white/65">
                          {r.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit form */}
            <div className="mt-8 border-t border-white/8 pt-6">
              <h3 className="mb-4 text-sm font-semibold text-white/70">
                Leave a Review
              </h3>

              {formSuccess ? (
                <div className="flex items-center gap-3 rounded-2xl border border-green-500/20 bg-green-500/[0.07] px-5 py-4">
                  <span className="text-lg">✓</span>
                  <div>
                    <p className="text-sm font-medium text-green-400">
                      Review submitted!
                    </p>
                    <p className="text-xs text-white/40">
                      It will appear here once approved by our team.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitReview} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="mb-1.5 block text-xs text-white/45">
                      Your name
                    </label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      maxLength={60}
                      placeholder="Satoshi"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition focus:border-orange-500/50 focus:bg-white/[0.07]"
                    />
                  </div>

                  {/* Rating */}
                  <div>
                    <label className="mb-1.5 block text-xs text-white/45">
                      Rating
                    </label>
                    <StarPicker
                      value={formRating}
                      onChange={setFormRating}
                    />
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="mb-1.5 block text-xs text-white/45">
                      Comment
                    </label>
                    <textarea
                      value={formComment}
                      onChange={(e) => setFormComment(e.target.value)}
                      rows={3}
                      maxLength={500}
                      placeholder="Share your experience with this app..."
                      className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition focus:border-orange-500/50 focus:bg-white/[0.07]"
                    />
                    <p className="mt-1 text-right text-xs text-white/25">
                      {formComment.length}/500
                    </p>
                  </div>

                  {formError && (
                    <p className="rounded-xl border border-red-500/20 bg-red-500/[0.07] px-4 py-2.5 text-xs text-red-400">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:opacity-50"
                  >
                    {formSubmitting ? (
                      <>
                        <span className="animate-spin">⟳</span> Submitting…
                      </>
                    ) : (
                      "Submit Review"
                    )}
                  </button>

                  <p className="text-xs text-white/25">
                    Reviews are moderated and will appear once approved.
                  </p>
                </form>
              )}
            </div>
          </div>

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
