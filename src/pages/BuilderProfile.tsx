import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { AppItem } from "../types";

type BuilderRow = {
  id: number;
  name: string;
  slug: string;
  bio: string | null;
  x_url: string | null;
  website_url: string | null;
  avatar_url: string | null;
  created_at: string;
};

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
  audit_status: "Audited" | "Not Audited" | "Unknown";
  risk_level: "Low" | "Medium" | "High" | "Unknown";
  featured: boolean;
  verified: boolean;
  status: string;
  created_at: string;
};

function mapRowToAppItem(row: AppRow): AppItem {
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

function AvatarCell({
  name,
  avatarUrl,
  size = "lg",
}: {
  name: string;
  avatarUrl: string | null;
  size?: "sm" | "lg";
}) {
  const [failed, setFailed] = useState(false);
  const show = !!avatarUrl && !failed;
  const sizeClass =
    size === "lg"
      ? "h-20 w-20 rounded-3xl text-2xl sm:h-24 sm:w-24"
      : "h-10 w-10 rounded-xl text-sm";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-orange-500/20 bg-orange-500/10 ${sizeClass}`}
    >
      {show ? (
        <img
          src={avatarUrl!}
          alt={`${name} avatar`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-bold text-orange-300">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function AppLogoCell({ app }: { app: AppItem }) {
  const [failed, setFailed] = useState(false);
  const show = !!app.logoImage && !failed;
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10">
      {show ? (
        <img
          src={app.logoImage}
          alt={`${app.name} logo`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-sm font-bold text-orange-300">
          {app.logo || app.name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function BuilderAppCard({ app }: { app: AppItem }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-orange-400/30 hover:bg-white/[0.06]">
      <div className="flex items-start gap-4">
        <AppLogoCell app={app} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-white">
              {app.name}
            </h3>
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
            {app.description}
          </p>
          <Link
            to={`/apps/${app.slug}`}
            className="mt-3 inline-block rounded-full border border-white/10 px-4 py-1.5 text-sm font-medium text-white/75 transition hover:border-orange-400/40 hover:text-orange-300"
          >
            View app →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BuilderProfile() {
  const { slug } = useParams<{ slug: string }>();
  const [builder, setBuilder] = useState<BuilderRow | null>(null);
  const [apps, setApps] = useState<AppItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;

    async function fetchBuilder() {
      setLoading(true);
      setNotFound(false);

      const { data, error } = await supabase
        .from("builders")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const row = data as BuilderRow;
      setBuilder(row);
      setLoading(false);

      setAppsLoading(true);
      const { data: appsData } = await supabase
        .from("apps")
        .select("*")
        .eq("builder_id", row.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (appsData && appsData.length > 0) {
        setApps((appsData as AppRow[]).map(mapRowToAppItem));
      }
      setAppsLoading(false);
    }

    fetchBuilder();
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl px-6 py-16 space-y-4">
          <div className="h-32 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]" />
          <div className="h-48 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]" />
        </div>
      </Layout>
    );
  }

  if (notFound || !builder) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl px-6 py-16">
          <h1 className="text-3xl font-bold">Builder not found</h1>
          <p className="mt-2 text-white/55">
            This builder profile doesn't exist yet.
          </p>
          <Link
            to="/apps"
            className="mt-6 inline-block text-sm text-orange-400 hover:text-orange-300"
          >
            ← Browse Apps
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-6 py-16">
        <Link
          to="/apps"
          className="mb-8 inline-block text-sm text-orange-400 transition hover:text-orange-300"
        >
          ← Back to Apps
        </Link>

        {/* Builder card */}
        <div className="rounded-[32px] border border-white/10 bg-white/[0.04] p-8 shadow-[0_10px_50px_rgba(255,255,255,0.03)]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <AvatarCell
              name={builder.name}
              avatarUrl={builder.avatar_url}
              size="lg"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs text-orange-300">
                  Builder
                </span>
              </div>

              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                {builder.name}
              </h1>

              <p className="mt-2 text-xs text-white/35">
                Member since{" "}
                {new Date(builder.created_at).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </p>

              {builder.bio && (
                <p className="mt-4 max-w-2xl text-base leading-7 text-white/70">
                  {builder.bio}
                </p>
              )}

              {/* Links */}
              <div className="mt-5 flex flex-wrap gap-3">
                {builder.website_url && (
                  <a
                    href={builder.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:border-orange-400/30 hover:text-orange-300"
                  >
                    🌐 Website
                  </a>
                )}
                {builder.x_url && (
                  <a
                    href={builder.x_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:border-orange-400/30 hover:text-orange-300"
                  >
                    𝕏 Follow on X
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Apps by this builder */}
        <div className="mt-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Apps by {builder.name}
              </h2>
              {!appsLoading && (
                <p className="mt-1 text-sm text-white/40">
                  {apps.length === 0
                    ? "No published apps yet"
                    : `${apps.length} published app${apps.length !== 1 ? "s" : ""}`}
                </p>
              )}
            </div>
          </div>

          {appsLoading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]"
                />
              ))}
            </div>
          ) : apps.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] px-8 py-12 text-center">
              <div className="text-4xl">🔨</div>
              <p className="text-sm text-white/50">
                No published apps linked to this builder yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {apps.map((app) => (
                <BuilderAppCard key={app.slug} app={app} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
