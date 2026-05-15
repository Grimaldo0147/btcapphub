import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

type DraftSeed = {
  name: string;
  slug: string;
  category: string;
  description: string;
  fullDescription: string;
  website: string;
  xUrl: string;
  logoImage: string;
  auditStatus: "Audited" | "Not Audited" | "Unknown";
  riskLevel: "Low" | "Medium" | "High" | "Unknown";
};

const DRAFT_SEEDS: DraftSeed[] = [
  {
    name: "Arkadiko Finance",
    slug: "arkadiko-finance",
    category: "DeFi",
    description: "Bitcoin-collateralized stablecoin protocol on Stacks.",
    fullDescription:
      "Arkadiko is a decentralized, non-custodial protocol on Stacks that lets users mint USDA — a Bitcoin-backed stablecoin — by locking STX as collateral.",
    website: "https://arkadiko.finance",
    xUrl: "https://x.com/ArkadikoFinance",
    logoImage: "https://arkadiko.finance/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Medium",
  },
  {
    name: "Xverse Wallet",
    slug: "xverse-wallet",
    category: "Wallets",
    description: "Bitcoin and Stacks web3 wallet for mobile and browser.",
    fullDescription:
      "Xverse is a Bitcoin web3 wallet enabling Stacks DeFi, NFTs, and app interaction from mobile and desktop browsers.",
    website: "https://www.xverse.app",
    xUrl: "https://x.com/XverseApp",
    logoImage: "https://www.xverse.app/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Low",
  },
  {
    name: "Boom NFTs",
    slug: "boom-nfts",
    category: "NFTs",
    description: "NFT marketplace built natively on Stacks.",
    fullDescription:
      "Boom is a Stacks-native NFT marketplace for minting, buying, and selling Bitcoin-secured digital collectibles.",
    website: "https://boom.money",
    xUrl: "https://x.com/boom_money_",
    logoImage: "https://boom.money/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Low",
  },
  {
    name: "Hiro Systems",
    slug: "hiro-systems",
    category: "Developer Tools",
    description: "Developer tools and APIs for building on Bitcoin and Stacks.",
    fullDescription:
      "Hiro Systems provides APIs, SDKs, and the Clarinet dev environment for writing and deploying Stacks smart contracts.",
    website: "https://www.hiro.so",
    xUrl: "https://x.com/hirosystems",
    logoImage: "https://www.hiro.so/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Low",
  },
  {
    name: "Bitflow",
    slug: "bitflow",
    category: "DeFi",
    description: "Decentralised exchange and liquidity layer on Stacks.",
    fullDescription:
      "Bitflow is a DEX and liquidity protocol on Stacks enabling efficient token swaps and yield-earning opportunities secured by Bitcoin.",
    website: "https://www.bitflow.finance",
    xUrl: "https://x.com/BitflowFinance",
    logoImage: "https://www.bitflow.finance/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Medium",
  },
  {
    name: "StackingDAO",
    slug: "stacking-dao",
    category: "DeFi",
    description: "Liquid stacking protocol for earning BTC yield on STX.",
    fullDescription:
      "StackingDAO lets users earn Bitcoin yield on their STX while staying liquid via stSTX tokens — no lock-up required.",
    website: "https://www.stackingdao.com",
    xUrl: "https://x.com/StackingDAO",
    logoImage: "https://www.stackingdao.com/favicon.ico",
    auditStatus: "Audited",
    riskLevel: "Low",
  },
  {
    name: "STX City",
    slug: "stx-city",
    category: "Analytics",
    description: "Token launchpad and analytics dashboard for Stacks.",
    fullDescription:
      "STX City provides a token launchpad and on-chain analytics for the Stacks ecosystem, helping users discover and track new projects.",
    website: "https://stx.city",
    xUrl: "https://x.com/stxcityapp",
    logoImage: "https://stx.city/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Medium",
  },
  {
    name: "Charisma",
    slug: "charisma",
    category: "Gaming",
    description: "On-chain RPG and DAO ecosystem on Stacks.",
    fullDescription:
      "Charisma is an on-chain RPG and governance ecosystem built on Stacks, blending gaming mechanics with DeFi and DAO governance.",
    website: "https://charisma.rocks",
    xUrl: "https://x.com/CharismaToken",
    logoImage: "https://charisma.rocks/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Medium",
  },
  {
    name: "Velar",
    slug: "velar",
    category: "DeFi",
    description: "Perpetuals and spot trading protocol on Bitcoin L2.",
    fullDescription:
      "Velar is a perpetuals and spot DEX on Stacks enabling leveraged trading and swaps backed by Bitcoin finality.",
    website: "https://www.velar.co",
    xUrl: "https://x.com/VelarBTC",
    logoImage: "https://www.velar.co/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "High",
  },
  {
    name: "Zest Protocol",
    slug: "zest-protocol",
    category: "DeFi",
    description: "Bitcoin-native lending and borrowing protocol on Stacks.",
    fullDescription:
      "Zest Protocol is a Bitcoin-native lending protocol on Stacks that enables borrowing and lending with BTC as collateral.",
    website: "https://www.zestprotocol.com",
    xUrl: "https://x.com/ZestProtocol",
    logoImage: "https://www.zestprotocol.com/favicon.ico",
    auditStatus: "Audited",
    riskLevel: "Medium",
  },
  {
    name: "Granite",
    slug: "granite",
    category: "DeFi",
    description: "Peer-to-peer Bitcoin lending on Stacks.",
    fullDescription:
      "Granite is a peer-to-peer Bitcoin lending marketplace on Stacks allowing users to lend and borrow BTC directly on-chain.",
    website: "https://granite.world",
    xUrl: "https://x.com/GraniteProtocol",
    logoImage: "https://granite.world/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "High",
  },
  {
    name: "Stacks Explorer",
    slug: "stacks-explorer",
    category: "Analytics",
    description: "Block explorer for the Stacks blockchain.",
    fullDescription:
      "The official Stacks block explorer lets users inspect transactions, contracts, blocks, and addresses on the Stacks network.",
    website: "https://explorer.hiro.so",
    xUrl: "https://x.com/hirosystems",
    logoImage: "https://explorer.hiro.so/favicon.ico",
    auditStatus: "Unknown",
    riskLevel: "Low",
  },
];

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

type DraftState = "idle" | "loading" | "added" | "exists" | "error";

type SessionUser = { email?: string };

export default function DiscoverDrafts() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const [draftStates, setDraftStates] = useState<Record<string, DraftState>>({});
  const [draftMessages, setDraftMessages] = useState<Record<string, string>>({});
  const [checkingExisting, setCheckingExisting] = useState(false);

  async function loadSession() {
    const { data } = await supabase.auth.getUser();
    setUser(data.user ? { email: data.user.email } : null);
    setAuthLoading(false);
  }

  useEffect(() => {
    loadSession();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadSession();
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user?.email) return;
    checkExistingSlugs();
  }, [user?.email]);

  async function checkExistingSlugs() {
    setCheckingExisting(true);
    const slugs = DRAFT_SEEDS.map((d) => d.slug);
    const { data } = await supabase
      .from("apps")
      .select("slug")
      .in("slug", slugs);

    if (data && data.length > 0) {
      const existingSet = new Set(data.map((r: { slug: string }) => r.slug));
      setDraftStates((prev) => {
        const next = { ...prev };
        existingSet.forEach((slug) => {
          next[slug] = "exists";
        });
        return next;
      });
    }
    setCheckingExisting(false);
  }

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
    else {
      setEmail("");
      setPassword("");
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  async function addToApps(draft: DraftSeed) {
    setDraftStates((prev) => ({ ...prev, [draft.slug]: "loading" }));
    setDraftMessages((prev) => ({ ...prev, [draft.slug]: "" }));

    const { error } = await supabase.from("apps").insert({
      name: draft.name,
      slug: draft.slug,
      category: draft.category,
      short_description: draft.description,
      full_description: draft.fullDescription,
      website_url: draft.website,
      x_url: draft.xUrl,
      logo_url: draft.logoImage || null,
      audit_status: draft.auditStatus,
      risk_level: draft.riskLevel,
      featured: false,
      verified: false,
      status: "approved",
    });

    if (error) {
      setDraftStates((prev) => ({ ...prev, [draft.slug]: "error" }));
      setDraftMessages((prev) => ({ ...prev, [draft.slug]: error.message }));
    } else {
      setDraftStates((prev) => ({ ...prev, [draft.slug]: "added" }));
    }
  }

  if (authLoading) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl px-6 py-16">
          <div className="h-8 w-48 animate-pulse rounded-full bg-white/10" />
        </div>
      </Layout>
    );
  }

  if (!user?.email) {
    return (
      <Layout>
        <div className="mx-auto max-w-md px-6 py-24">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-orange-500/20 bg-orange-500/10 text-lg">
                🔐
              </div>
              <div>
                <h1 className="text-xl font-bold">Admin Access</h1>
                <p className="text-xs text-white/45">Discover Drafts is admin-only</p>
              </div>
            </div>

            <form onSubmit={signIn} className="flex flex-col gap-4">
              <input
                type="email"
                placeholder="Admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35 focus:border-orange-500/40"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35 focus:border-orange-500/40"
              />
              {authError && (
                <p className="text-sm text-red-400">{authError}</p>
              )}
              <button
                type="submit"
                className="rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-400"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      </Layout>
    );
  }

  const added = Object.values(draftStates).filter((s) => s === "added").length;
  const existing = Object.values(draftStates).filter((s) => s === "exists").length;

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-6 py-16">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              Admin Tool
            </div>
            <h1 className="text-3xl font-bold">🔭 Discover Drafts</h1>
            <p className="mt-2 text-white/55">
              Auto-discovered Stacks ecosystem projects ready to publish.
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-white/40">
              <span>{DRAFT_SEEDS.length} total drafts</span>
              {checkingExisting ? (
                <span>Checking existing…</span>
              ) : (
                <>
                  <span className="text-green-400">{existing} already in directory</span>
                  {added > 0 && (
                    <span className="text-orange-400">{added} added this session</span>
                  )}
                </>
              )}
            </div>
          </div>

          <button
            onClick={signOut}
            className="self-start rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60 transition hover:border-red-500/30 hover:text-red-400"
          >
            Sign Out
          </button>
        </div>

        {/* Draft list */}
        <div className="space-y-4">
          {DRAFT_SEEDS.map((draft) => {
            const state = draftStates[draft.slug] ?? "idle";
            const msg = draftMessages[draft.slug] ?? "";

            return (
              <div
                key={draft.slug}
                className={`rounded-3xl border p-5 transition ${
                  state === "added" || state === "exists"
                    ? "border-white/5 bg-white/[0.02] opacity-60"
                    : "border-white/10 bg-white/[0.04] hover:border-orange-400/20"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {/* Logo */}
                  <LogoCell name={draft.name} logoImage={draft.logoImage} />

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-white">
                        {draft.name}
                      </h2>

                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/50">
                        {state === "exists"
                          ? "Already in directory"
                          : state === "added"
                          ? "Added this session"
                          : "Needs Review"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-white/55">{draft.description}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs text-orange-300">
                        {draft.category}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs ${getAuditStyle(draft.auditStatus)}`}
                      >
                        {draft.auditStatus}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs ${getRiskStyle(draft.riskLevel)}`}
                      >
                        Risk: {draft.riskLevel}
                      </span>
                      <a
                        href={draft.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-white/35 underline-offset-2 hover:text-orange-300 hover:underline"
                      >
                        {draft.website.replace(/^https?:\/\//, "")}
                      </a>
                    </div>

                    {msg && (
                      <p className="mt-2 text-xs text-red-400">{msg}</p>
                    )}
                  </div>

                  {/* Action */}
                  <div className="shrink-0 self-start sm:self-center">
                    {state === "exists" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-sm text-white/30">
                        ✓ In directory
                      </span>
                    ) : state === "added" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm text-green-300">
                        ✓ Added
                      </span>
                    ) : (
                      <button
                        onClick={() => addToApps(draft)}
                        disabled={state === "loading" || checkingExisting}
                        className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {state === "loading" ? (
                          <>
                            <span className="animate-spin">⟳</span>
                            Adding…
                          </>
                        ) : (
                          "+ Add to Apps"
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}

function LogoCell({ name, logoImage }: { name: string; logoImage: string }) {
  const [failed, setFailed] = useState(false);
  const show = !!logoImage && !failed;
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10">
      {show ? (
        <img
          src={logoImage}
          alt={`${name} logo`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-base font-bold text-orange-300">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}
