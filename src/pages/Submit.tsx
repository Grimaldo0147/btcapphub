import { useState } from "react";
import Layout from "../components/Layout";
import { AppItem } from "../types";
import { supabase } from "../lib/supabase";
import { useWallet } from "../context/WalletContext";
import {
  registerAppOnChain,
  getTxExplorerUrl,
  nameToSlug,
} from "../lib/stacksContract";

// ─── Validation constants & helpers ──────────────────────────────────────────
const NAME_MAX = 80;
const DESC_MAX = 300;

function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidXUrl(value: string): boolean {
  return isValidUrl(value) && (value.includes("x.com/") || value.includes("twitter.com/"));
}

/** Returns true if any single character appears 5+ times in a row. */
function hasRepeatedChars(value: string): boolean {
  return /(.)\1{4,}/.test(value);
}

/** Count distinct HTTP/HTTPS links in a block of text. */
function countLinks(value: string): number {
  return (value.match(/https?:\/\//gi) ?? []).length;
}

type FieldErrors = Partial<
  Record<"name" | "description" | "website" | "xUrl" | "contactEmail", string>
>;

function validateFields(fields: {
  name: string;
  description: string;
  website: string;
  xUrl: string;
  contactEmail: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const { name, description, website, xUrl, contactEmail } = fields;

  if (!name)
    errors.name = "App name is required.";
  else if (name.length > NAME_MAX)
    errors.name = `App name must be ${NAME_MAX} characters or fewer.`;
  else if (hasRepeatedChars(name))
    errors.name = "App name contains suspicious repeated characters.";

  if (!description)
    errors.description = "Description is required.";
  else if (description.length > DESC_MAX)
    errors.description = `Description must be ${DESC_MAX} characters or fewer.`;
  else if (hasRepeatedChars(description))
    errors.description = "Description contains suspicious repeated characters.";
  else if (countLinks(description) > 2)
    errors.description = "Description contains too many links. Keep it to 2 or fewer.";

  if (!website)
    errors.website = "Website URL is required.";
  else if (!isValidUrl(website))
    errors.website = "Please enter a valid URL starting with https:// or http://.";

  if (!xUrl)
    errors.xUrl = "X profile URL is required.";
  else if (!isValidXUrl(xUrl))
    errors.xUrl = "Please enter a valid X or Twitter URL (e.g. https://x.com/yourapp).";

  if (!contactEmail)
    errors.contactEmail = "Contact email is required.";
  else if (!isValidEmail(contactEmail))
    errors.contactEmail = "Please enter a valid email address.";

  return errors;
}

// ─────────────────────────────────────────────────────────────────────────────

type TxState = "idle" | "pending" | "success" | "cancelled";

export default function Submit() {
  // ─── Form fields ──────────────────────────────────────────────────────────
  const [name, setName] = useState("");
  const [logo, setLogo] = useState("");
  const [logoImage, setLogoImage] = useState("");
  const [category, setCategory] = useState("DeFi");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [xUrl, setXUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [auditStatus, setAuditStatus] = useState<AppItem["auditStatus"]>("Unknown");
  const [riskLevel, setRiskLevel] = useState<AppItem["riskLevel"]>("Unknown");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ─── On-chain registration state ─────────────────────────────────────────
  const { connected, connecting, connectWallet } = useWallet();
  const [submissionId, setSubmissionId] = useState<number | null>(null);
  const [chainData, setChainData] = useState<{
    slug: string;
    name: string;
    category: string;
    website: string;
  } | null>(null);
  const [txState, setTxState] = useState<TxState>("idle");
  const [txId, setTxId] = useState("");

  // ─── Logo upload ──────────────────────────────────────────────────────────
  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    const maxSizeInBytes = 1024 * 1024 * 2;
    if (file.size > maxSizeInBytes) {
      setMessage("Logo image is too large. Please use an image under 2MB.");
      return;
    }

    setIsUploading(true);
    setMessage("");

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        setLogoImage(result);
        if (!logo.trim() && name.trim()) {
          setLogo(name.trim().charAt(0).toUpperCase());
        }
      }
      setIsUploading(false);
    };

    reader.onerror = () => {
      setMessage("Failed to read image. Please try another one.");
      setIsUploading(false);
    };

    reader.readAsDataURL(file);
  }

  // ─── Form submit ──────────────────────────────────────────────────────────
  async function submit(e: React.FormEvent) {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedWebsite = website.trim();
    const trimmedXUrl = xUrl.trim();
    const trimmedEmail = contactEmail.trim();

    const validationErrors = validateFields({
      name: trimmedName,
      description: trimmedDescription,
      website: trimmedWebsite,
      xUrl: trimmedXUrl,
      contactEmail: trimmedEmail,
    });

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setMessage("Please fix the errors above before submitting.");
      setMessageIsError(true);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    setMessage("");

    // ── Diagnostic dump ────────────────────────────────────────────────────
    // Visible in the browser DevTools console. Helps confirm the exact payload,
    // Supabase project URL, anon key prefix, and active auth session so you can
    // match them against the RLS policy in the Supabase dashboard.
    const insertPayload = {
      project_name: trimmedName,
      category,
      description: trimmedDescription,
      website_url: trimmedWebsite,
      x_url: trimmedXUrl,
      contact_email: trimmedEmail,
      logo_url: logoImage ? "(base64 image — truncated)" : null,
      audit_status: auditStatus,
      risk_level: riskLevel,
      status: "pending",
    };
    const { data: sessionData } = await supabase.auth.getSession();
    console.log("[BTCAppHub] About to insert submission", {
      table: "public.submissions",
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
      anonKeyPrefix: (import.meta.env.VITE_SUPABASE_ANON_KEY as string)?.slice(0, 20) + "…",
      activeSession: sessionData?.session ? "authenticated" : "anon (no session)",
      payload: insertPayload,
    });

    // ── Step 1: insert only (no .select) ──────────────────────────────────
    // Separating insert from select avoids triggering a SELECT RLS check
    // on top of the INSERT check — the most common cause of "violates RLS"
    // when only an INSERT policy exists for the anon role.
    const { error: insertError } = await supabase
      .from("submissions")
      .insert({
        project_name: trimmedName,
        category,
        description: trimmedDescription,
        website_url: trimmedWebsite,
        x_url: trimmedXUrl,
        contact_email: trimmedEmail,
        logo_url: logoImage || null,
        audit_status: auditStatus,
        risk_level: riskLevel,
        status: "pending",
      });

    if (insertError) {
      setIsSubmitting(false);
      console.error("[BTCAppHub] Submission insert failed", {
        message: insertError.message,
        code: insertError.code,
        details: insertError.details,
        hint: insertError.hint,
        table: "public.submissions",
        role: sessionData?.session ? "authenticated" : "anon",
      });
      setMessage(`Submission failed: ${insertError.message}`);
      return;
    }

    // ── Step 2: fetch the new row id (needs SELECT policy) ────────────────
    // This is a best-effort read. If it fails (e.g. no SELECT policy for
    // anon), submission was still saved — we just won't be able to attach
    // the registry txid to it in Supabase later.
    let newId: number | null = null;
    const { data: selectData, error: selectError } = await supabase
      .from("submissions")
      .select("id")
      .eq("contact_email", trimmedEmail)
      .eq("project_name", trimmedName)
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (selectError) {
      console.warn("[BTCAppHub] Could not read back submission id (SELECT policy may be missing for anon)", {
        message: selectError.message,
      });
    } else if (selectData?.id) {
      newId = selectData.id as number;
    }

    setIsSubmitting(false);

    console.log("[BTCAppHub] Submission successful", {
      id: newId,
      project_name: trimmedName,
      category,
      website_url: trimmedWebsite,
      status: "pending",
    });

    // Store submission id and form data so the on-chain step can use them
    if (newId) setSubmissionId(newId);
    setChainData({
      slug: nameToSlug(trimmedName),
      name: trimmedName,
      category,
      website: trimmedWebsite,
    });

    setMessageIsError(false);
    setMessage("App submitted successfully. It is now pending review.");

    // Reset form fields
    setName("");
    setLogo("");
    setLogoImage("");
    setCategory("DeFi");
    setDescription("");
    setWebsite("");
    setXUrl("");
    setContactEmail("");
    setAuditStatus("Unknown");
    setRiskLevel("Unknown");
    setTxState("idle");
  }

  // ─── On-chain registration ────────────────────────────────────────────────
  function handleRegisterOnChain() {
    if (!chainData) return;
    setTxState("pending");

    registerAppOnChain(
      chainData,
      async (receivedTxId) => {
        setTxId(receivedTxId);
        setTxState("success");
        // Persist txid back to the submission row
        if (submissionId) {
          await supabase
            .from("submissions")
            .update({ registry_txid: receivedTxId })
            .eq("id", submissionId);
        }
      },
      () => setTxState("cancelled")
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-6 py-16">
        {/* ─── Recommended Flow ──────────────────────────────────────────── */}
        <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">
            Recommended Flow
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                1
              </span>
              <div>
                <p className="text-sm font-medium text-white">Submit for Review</p>
                <p className="text-xs text-white/40">Moderators approve your listing</p>
              </div>
            </div>
            <span className="hidden text-white/20 sm:block">→</span>
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/10 text-xs font-bold text-orange-400">
                2
              </span>
              <div>
                <p className="text-sm font-medium text-white/70">Register On-chain</p>
                <p className="text-xs text-white/40">Anchor ownership on Stacks (optional)</p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Submit for Review form ─────────────────────────────────────── */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8">
          <h1 className="text-3xl font-bold">Submit App</h1>
          <p className="mt-2 text-white/55">
            Submit a new app for review on BTCAppHub.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <input
                placeholder="App name"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))}
                maxLength={NAME_MAX}
                className={`w-full rounded-2xl border bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35 ${fieldErrors.name ? "border-red-500/60" : "border-white/10"}`}
              />
              <div className="mt-1 flex items-center justify-between px-1">
                {fieldErrors.name
                  ? <p className="text-xs text-red-400">{fieldErrors.name}</p>
                  : <span />}
                <p className={`ml-auto text-xs ${name.length >= NAME_MAX ? "text-red-400" : "text-white/30"}`}>
                  {name.length}/{NAME_MAX}
                </p>
              </div>
            </div>

            <input
              placeholder="Fallback logo letter or short text"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35"
            />

            <div className="rounded-2xl border border-white/10 bg-neutral-900 p-4">
              <label className="mb-3 block text-sm text-white/75">
                Upload logo from gallery/files
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full text-sm text-white/70 file:mr-4 file:rounded-full file:border-0 file:bg-orange-500 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-orange-400"
              />

              <p className="mt-2 text-xs text-white/45">
                Best for V1: use a square image under 2MB.
              </p>

              {isUploading ? (
                <p className="mt-3 text-sm text-orange-300">Uploading logo...</p>
              ) : null}

              {logoImage ? (
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10">
                    <img
                      src={logoImage}
                      alt="Logo preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="text-sm text-white/65">Logo preview</p>
                </div>
              ) : null}
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none"
            >
              <option>DeFi</option>
              <option>Wallets</option>
              <option>NFTs</option>
              <option>Gaming</option>
              <option>Infrastructure</option>
              <option>Analytics</option>
              <option>Education</option>
              <option>Developer Tools</option>
            </select>

            <div>
              <textarea
                placeholder="Short description"
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, DESC_MAX))}
                maxLength={DESC_MAX}
                rows={3}
                className={`w-full rounded-2xl border bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35 ${fieldErrors.description ? "border-red-500/60" : "border-white/10"}`}
              />
              <div className="mt-1 flex items-center justify-between px-1">
                {fieldErrors.description
                  ? <p className="text-xs text-red-400">{fieldErrors.description}</p>
                  : <span />}
                <p className={`ml-auto text-xs ${description.length >= DESC_MAX ? "text-red-400" : "text-white/30"}`}>
                  {description.length}/{DESC_MAX}
                </p>
              </div>
            </div>

            <div>
              <input
                placeholder="Website URL (https://yourapp.com)"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className={`w-full rounded-2xl border bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35 ${fieldErrors.website ? "border-red-500/60" : "border-white/10"}`}
              />
              {fieldErrors.website && (
                <p className="mt-1 px-1 text-xs text-red-400">{fieldErrors.website}</p>
              )}
            </div>

            <div>
              <input
                placeholder="X profile URL (https://x.com/yourapp)"
                value={xUrl}
                onChange={(e) => setXUrl(e.target.value)}
                className={`w-full rounded-2xl border bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35 ${fieldErrors.xUrl ? "border-red-500/60" : "border-white/10"}`}
              />
              {fieldErrors.xUrl && (
                <p className="mt-1 px-1 text-xs text-red-400">{fieldErrors.xUrl}</p>
              )}
            </div>

            <div>
              <input
                type="email"
                placeholder="Contact email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={`w-full rounded-2xl border bg-neutral-900 px-4 py-3 text-white outline-none placeholder:text-white/35 ${fieldErrors.contactEmail ? "border-red-500/60" : "border-white/10"}`}
              />
              {fieldErrors.contactEmail && (
                <p className="mt-1 px-1 text-xs text-red-400">{fieldErrors.contactEmail}</p>
              )}
            </div>

            <select
              value={auditStatus}
              onChange={(e) =>
                setAuditStatus(e.target.value as AppItem["auditStatus"])
              }
              className="w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none"
            >
              <option value="Unknown">Audit Status: Unknown</option>
              <option value="Audited">Audit Status: Audited</option>
              <option value="Not Audited">Audit Status: Not Audited</option>
            </select>

            <select
              value={riskLevel}
              onChange={(e) =>
                setRiskLevel(e.target.value as AppItem["riskLevel"])
              }
              className="w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none"
            >
              <option value="Unknown">Risk Level: Unknown</option>
              <option value="Low">Risk Level: Low</option>
              <option value="Medium">Risk Level: Medium</option>
              <option value="High">Risk Level: High</option>
            </select>

            <div className="space-y-2">
              <button
                disabled={isSubmitting}
                className="rounded-full bg-orange-500 px-6 py-3 font-medium text-white transition hover:bg-orange-400 disabled:opacity-60"
              >
                {isSubmitting ? "Submitting…" : "Submit for Review"}
              </button>
              <p className="text-xs text-white/35">
                Send your app to BTCAppHub moderators for approval.
              </p>
            </div>

            {message ? (
              <p className={`text-sm ${messageIsError ? "text-red-400" : "text-green-400"}`}>
                {message}
              </p>
            ) : null}
          </form>
        </div>

        {/* ─── On-chain Registration ─────────────────────────────────────── */}
        {chainData && (
          <div className="mt-6 rounded-3xl border border-orange-500/20 bg-orange-500/[0.04] p-8">
            {/* Step indicator */}
            <div className="mb-5 flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/10 text-xs font-bold text-orange-400">
                2
              </span>
              <span className="text-xs font-semibold uppercase tracking-widest text-orange-400/70">
                Optional next step
              </span>
            </div>

            <div className="flex items-start gap-4">
              <span className="mt-0.5 text-2xl">⛓</span>
              <div className="flex-1">
                <h2 className="text-xl font-bold">Register On-chain</h2>
                <p className="mt-1 text-sm text-white/55">
                  Create a public, permanent record of your app's ownership
                  on the Stacks blockchain via the BTCAppHub registry contract.
                  This is independent of the moderation process.
                </p>

                <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm">
                  <div className="grid grid-cols-2 gap-y-1 text-white/55">
                    <span>Slug</span>
                    <span className="font-mono text-white/80">{chainData.slug}</span>
                    <span>Name</span>
                    <span className="text-white/80">{chainData.name}</span>
                    <span>Category</span>
                    <span className="text-white/80">{chainData.category}</span>
                    <span>Website</span>
                    <span className="truncate text-white/80">{chainData.website}</span>
                  </div>
                </div>

                <div className="mt-5">
                  {/* Not connected */}
                  {!connected && txState !== "success" && (
                    <div className="space-y-3">
                      <p className="text-sm text-white/55">
                        Connect a Stacks wallet (Leather or Xverse) to register on-chain.
                      </p>
                      <button
                        onClick={connectWallet}
                        disabled={connecting}
                        className="rounded-full border border-orange-500/40 bg-orange-500/10 px-5 py-2.5 text-sm font-medium text-orange-300 transition hover:bg-orange-500/20 disabled:opacity-60"
                      >
                        {connecting ? "Connecting…" : "Connect Wallet"}
                      </button>
                    </div>
                  )}

                  {/* Ready to register */}
                  {connected && txState === "idle" && (
                    <div className="space-y-2">
                      <button
                        onClick={handleRegisterOnChain}
                        className="rounded-full bg-orange-500 px-6 py-3 font-medium text-white transition hover:bg-orange-400"
                      >
                        Register On-chain
                      </button>
                      <p className="text-xs text-white/35">
                        Create public on-chain proof of app ownership on Stacks.
                      </p>
                    </div>
                  )}

                  {/* Pending — wallet popup is open */}
                  {txState === "pending" && (
                    <div className="flex items-center gap-3 rounded-2xl border border-orange-500/20 bg-orange-500/5 px-4 py-3">
                      <svg
                        className="h-4 w-4 animate-spin text-orange-400"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                        />
                      </svg>
                      <p className="text-sm text-orange-300">
                        Waiting for wallet confirmation…
                      </p>
                    </div>
                  )}

                  {/* Cancelled */}
                  {txState === "cancelled" && (
                    <div className="space-y-3">
                      <p className="text-sm text-white/50">Transaction cancelled.</p>
                      <button
                        onClick={handleRegisterOnChain}
                        className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white/70 transition hover:border-orange-500/40 hover:text-orange-300"
                      >
                        Try Again
                      </button>
                    </div>
                  )}

                  {/* Success */}
                  {txState === "success" && (
                    <div className="space-y-3 rounded-2xl border border-green-500/20 bg-green-500/5 p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg text-green-400">✓</span>
                        <span className="font-semibold text-green-300">
                          Transaction broadcast successfully
                        </span>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-white/35">
                          Transaction ID
                        </p>
                        <p className="mt-1 break-all font-mono text-xs text-white/70">
                          {txId}
                        </p>
                      </div>
                      <a
                        href={getTxExplorerUrl(txId)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm font-medium text-green-300 transition hover:bg-green-500/20"
                      >
                        View on Explorer ↗
                      </a>
                      <p className="text-xs text-white/35">
                        The transaction will confirm on Stacks within a few
                        minutes. Your submission is saved regardless.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
