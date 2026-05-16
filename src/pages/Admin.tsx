import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

type SubmissionRow = {
  id: number;
  project_name: string;
  category: string;
  description: string;
  website_url: string;
  x_url: string;
  contact_email: string;
  logo_url: string | null;
  audit_status: "Audited" | "Not Audited" | "Unknown";
  risk_level: "Low" | "Medium" | "High" | "Unknown";
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

type PendingReview = {
  id: number;
  app_id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  status: string;
  created_at: string;
  apps: { name: string } | null;
};

type SessionUser = {
  email?: string;
};

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5 text-sm">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rating ? "text-orange-400" : "text-white/15"}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"submissions" | "reviews">("submissions");

  async function loadSession() {
    const { data } = await supabase.auth.getUser();
    setUser(data.user ? { email: data.user.email } : null);
  }

  async function loadSubmissions() {
    setLoading(true);
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      setSubmissions([]);
      setLoading(false);
      return;
    }

    setSubmissions((data || []) as SubmissionRow[]);
    setLoading(false);
  }

  async function loadReviews() {
    setReviewsLoading(true);
    const { data, error } = await supabase
      .from("app_reviews")
      .select("*, apps(name)")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      setReviews([]);
      setReviewsLoading(false);
      return;
    }

    setReviews((data || []) as PendingReview[]);
    setReviewsLoading(false);
  }

  useEffect(() => {
    loadSession();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadSession();
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user?.email) {
      loadSubmissions();
      loadReviews();
    } else {
      setLoading(false);
    }
  }, [user?.email]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setEmail("");
    setPassword("");
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSubmissions([]);
    setReviews([]);
  }

  async function approve(submission: SubmissionRow) {
    setMessage("");

    const slug = submission.project_name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const { error: insertError } = await supabase.from("apps").insert({
      name: submission.project_name,
      slug,
      category: submission.category,
      short_description: submission.description,
      full_description: submission.description,
      website_url: submission.website_url,
      x_url: submission.x_url,
      logo_url: submission.logo_url,
      audit_status: submission.audit_status,
      risk_level: submission.risk_level,
      featured: false,
      status: "approved",
    });

    if (insertError) {
      setMessage(`Approve failed: ${insertError.message}`);
      return;
    }

    const { error: updateError } = await supabase
      .from("submissions")
      .update({ status: "approved" })
      .eq("id", submission.id);

    if (updateError) {
      setMessage(`Submission update failed: ${updateError.message}`);
      return;
    }

    setMessage(`Approved: ${submission.project_name}`);
    await loadSubmissions();
  }

  async function reject(submission: SubmissionRow) {
    setMessage("");

    const { error } = await supabase
      .from("submissions")
      .update({ status: "rejected" })
      .eq("id", submission.id);

    if (error) {
      setMessage(`Reject failed: ${error.message}`);
      return;
    }

    setMessage(`Rejected: ${submission.project_name}`);
    await loadSubmissions();
  }

  async function approveReview(review: PendingReview) {
    setMessage("");

    const { error } = await supabase
      .from("app_reviews")
      .update({ status: "approved" })
      .eq("id", review.id);

    if (error) {
      setMessage(`Approve failed: ${error.message}`);
      return;
    }

    setMessage(`Review by "${review.reviewer_name}" approved.`);
    await loadReviews();
  }

  async function rejectReview(review: PendingReview) {
    setMessage("");

    const { error } = await supabase
      .from("app_reviews")
      .update({ status: "rejected" })
      .eq("id", review.id);

    if (error) {
      setMessage(`Reject failed: ${error.message}`);
      return;
    }

    setMessage(`Review by "${review.reviewer_name}" rejected.`);
    await loadReviews();
  }

  const pendingCount = useMemo(() => submissions.length, [submissions]);
  const pendingReviewsCount = useMemo(() => reviews.length, [reviews]);

  if (!user?.email) {
    return (
      <Layout>
        <div className="mx-auto max-w-xl px-6 py-16">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8">
            <h1 className="text-3xl font-bold">Admin Login</h1>
            <p className="mt-2 text-white/65">
              Sign in to review pending submissions.
            </p>

            <form onSubmit={signIn} className="mt-8 space-y-4">
              <input
                type="email"
                placeholder="Admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-white outline-none"
                required
              />
              <button className="rounded-full bg-orange-500 px-6 py-3 font-medium text-white transition hover:bg-orange-400">
                Sign in
              </button>
              {message ? (
                <p className="text-sm text-orange-300">{message}</p>
              ) : null}
            </form>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-16">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Admin Panel</h1>
            <p className="mt-2 text-white/65">Signed in as {user.email}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm">
              <span className="text-orange-300">
                Pending submissions: {pendingCount}
              </span>
              <span className="text-orange-300">
                Pending reviews: {pendingReviewsCount}
              </span>
            </div>
          </div>

          <button
            onClick={signOut}
            className="rounded-full border border-white/10 px-5 py-2 text-sm text-white transition hover:border-orange-400 hover:text-orange-300"
          >
            Sign out
          </button>
        </div>

        {message ? (
          <div className="mb-6 rounded-2xl border border-orange-500/20 bg-orange-500/10 p-4 text-sm text-orange-300">
            {message}
          </div>
        ) : null}

        {/* Tab toggle */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setActiveTab("submissions")}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${
              activeTab === "submissions"
                ? "bg-orange-500 text-white"
                : "border border-white/10 text-white/60 hover:border-orange-400/40 hover:text-white"
            }`}
          >
            App Submissions
            {pendingCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  activeTab === "submissions"
                    ? "bg-white/20 text-white"
                    : "bg-orange-500/20 text-orange-300"
                }`}
              >
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("reviews")}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${
              activeTab === "reviews"
                ? "bg-orange-500 text-white"
                : "border border-white/10 text-white/60 hover:border-orange-400/40 hover:text-white"
            }`}
          >
            Reviews
            {pendingReviewsCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  activeTab === "reviews"
                    ? "bg-white/20 text-white"
                    : "bg-orange-500/20 text-orange-300"
                }`}
              >
                {pendingReviewsCount}
              </span>
            )}
          </button>
        </div>

        {/* App Submissions tab */}
        {activeTab === "submissions" && (
          <>
            {loading ? (
              <div className="space-y-4">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="h-40 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]"
                  />
                ))}
              </div>
            ) : submissions.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/10 bg-white/[0.04] px-8 py-14 text-center">
                <span className="text-3xl opacity-40">✅</span>
                <p className="text-white/55">No pending submissions.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {submissions.map((submission) => (
                  <div
                    key={submission.id}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-semibold">
                            {submission.project_name}
                          </h2>
                          <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs text-orange-300">
                            {submission.category}
                          </span>
                        </div>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">
                          {submission.description}
                        </p>
                        <div className="mt-4 grid grid-cols-1 gap-1.5 text-sm text-white/55 sm:grid-cols-2">
                          <p>🌐 {submission.website_url}</p>
                          <p>𝕏 {submission.x_url}</p>
                          <p>✉️ {submission.contact_email}</p>
                          <p>Audit: {submission.audit_status}</p>
                          <p>Risk: {submission.risk_level}</p>
                          <p className="text-xs text-white/35">
                            Submitted{" "}
                            {new Date(submission.created_at).toLocaleDateString(
                              undefined,
                              { month: "short", day: "numeric", year: "numeric" }
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => approve(submission)}
                          className="rounded-full bg-green-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-500"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => reject(submission)}
                          className="rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-red-500"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Reviews tab */}
        {activeTab === "reviews" && (
          <>
            {reviewsLoading ? (
              <div className="space-y-4">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="h-36 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]"
                  />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/10 bg-white/[0.04] px-8 py-14 text-center">
                <span className="text-3xl opacity-40">💬</span>
                <p className="text-white/55">No pending reviews.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        {/* Reviewer + app */}
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-sm font-bold text-orange-300">
                            {review.reviewer_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-white">
                              {review.reviewer_name}
                            </span>
                            {review.apps?.name && (
                              <span className="ml-2 text-sm text-white/40">
                                on{" "}
                                <span className="text-orange-300">
                                  {review.apps.name}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Rating + date */}
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <StarDisplay rating={review.rating} />
                          <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-2.5 py-0.5 text-xs text-orange-300">
                            {review.rating}/5
                          </span>
                          <span className="text-xs text-white/30">
                            {new Date(review.created_at).toLocaleDateString(
                              undefined,
                              { month: "short", day: "numeric", year: "numeric" }
                            )}
                          </span>
                        </div>

                        {/* Comment */}
                        {review.comment && (
                          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">
                            "{review.comment}"
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => approveReview(review)}
                          className="rounded-full bg-green-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-500"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => rejectReview(review)}
                          className="rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-red-500"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
