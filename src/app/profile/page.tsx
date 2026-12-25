"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Account = {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  country: string;
  gender: "MALE" | "FEMALE" | null;
  bio: string;
  membership: string;
  kycStatus: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (response) => {
        const result = await response.json();
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error(result.error ?? "Could not load your profile.");
        if (active) setAccount(result.user);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load your profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account) return;
    setError("");
    setMessage("");
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("fullName"),
          country: form.get("country"),
          bio: form.get("bio"),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Profile update failed.");
        return;
      }
      setAccount((current) => current ? { ...current, ...result.user } : current);
      setMessage("Profile updated.");
    } catch {
      setError("Could not reach SKP. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        const result = await response.json();
        setError(result.error ?? "Logout failed.");
        return;
      }
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Could not reach SKP. Check your connection and try again.");
    }
  }

  if (loading) return <main className="auth-page"><p>Loading account…</p></main>;
  if (!account) {
    return <main className="auth-page"><section className="auth-panel"><h1>Account unavailable</h1><p className="auth-error">{error}</p><Link href="/login">Log in</Link></section></main>;
  }

  return (
    <main className="auth-page">
      <section className="auth-panel profile-panel">
        <div className="profile-top"><Link className="auth-brand" href="/">SKP <span>Connect · Share · Grow</span></Link><button className="text-button" onClick={logout}>Log out</button></div>
        <p className="eyebrow">{account.gender === "FEMALE" ? "Creator account" : "Member account"}</p>
        <h1>Your profile</h1>
        <p className="auth-description">@{account.username} · {account.membership} membership</p>
        <form className="auth-form" onSubmit={save}>
          <label>Full name<input name="fullName" defaultValue={account.fullName} minLength={2} maxLength={80} required /></label>
          <label>Country<input name="country" defaultValue={account.country} minLength={2} maxLength={80} required /></label>
          <label>Bio<textarea name="bio" defaultValue={account.bio} maxLength={300} rows={4} /></label>
          <label>Email<input value={account.email} disabled /></label>
          <label>Phone number<input value={account.phone} disabled /></label>
          <label>Account type<input value={account.gender ?? "Admin"} disabled /></label>
          {account.gender === "FEMALE" && <p className="profile-status">KYC status: {account.kycStatus.replaceAll("_", " ")}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}
          <button className="auth-submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
        </form>
        <p className="auth-footer"><Link href="/">Return to SKP Home</Link></p>
      </section>
    </main>
  );
}
