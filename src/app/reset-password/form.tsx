"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthPanel } from "@/components/auth-panel";

export function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== form.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/password-reset/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not update your password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Could not reach SKP. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPanel title="Choose a new password" description="Reset links can only be used once and expire after 30 minutes." footer={done ? <Link href="/login">Continue to log in</Link> : <Link href="/login">Back to log in</Link>}>
      {done ? (
        <p className="auth-success" role="status">Your password was updated. Other sessions have been signed out.</p>
      ) : token ? (
        <form className="auth-form" onSubmit={submit}>
          <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
          <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={submitting}>{submitting ? "Updating…" : "Update password"}</button>
        </form>
      ) : (
        <p className="auth-error" role="alert">The password reset link is missing or invalid. Request another link.</p>
      )}
    </AuthPanel>
  );
}
