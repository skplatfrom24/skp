"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthPanel } from "@/components/auth-panel";

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email") }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not request a password reset.");
        return;
      }
      setMessage(result.message);
    } catch {
      setError("Could not reach SKP. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPanel title="Reset your password" description="We’ll email a one-time reset link if the account is registered." footer={<Link href="/login">Back to log in</Link>}>
      <form className="auth-form" onSubmit={submit}>
        <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="auth-success" role="status">{message}</p>}
        <button className="auth-submit" disabled={submitting}>{submitting ? "Sending…" : "Send reset link"}</button>
      </form>
    </AuthPanel>
  );
}
