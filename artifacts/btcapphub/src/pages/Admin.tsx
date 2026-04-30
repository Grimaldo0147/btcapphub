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

type SessionUser = {
  email?: string;
};

export default function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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
      setMessage(`Submission updated failed: ${updateError.message}`);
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

  const pendingCount = useMemo(() => submissions.length, [submissions]);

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
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Admin Panel</h1>
            <p className="mt-2 text-white/65">
              Signed in as {user.email}
            </p>
            <p className="mt-1 text-sm text-orange-300">
              Pending submissions: {pendingCount}
            </p>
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

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-white/70">
            Loading submissions...
          </div>
        ) : submissions.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-white/70">
            No pending submissions.
          </div>
        ) : (
          <div className="space-y-5">
            {submissions.map((submission) => (
              <div
                key={submission.id}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">
                      {submission.project_name}
                    </h2>
                    <p className="mt-1 text-sm text-orange-300">
                      {submission.category}
                    </p>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">
                      {submission.description}
                    </p>
                    <div className="mt-4 space-y-2 text-sm text-white/65">
                      <p>Website: {submission.website_url}</p>
                      <p>X: {submission.x_url}</p>
                      <p>Email: {submission.contact_email}</p>
                      <p>Audit: {submission.audit_status}</p>
                      <p>Risk: {submission.risk_level}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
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
      </div>
    </Layout>
  );
}