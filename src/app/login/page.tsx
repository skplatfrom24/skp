"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthPanel } from "@/components/auth-panel";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: form.get("identifier"),
          password: form.get("password"),
          remember: form.get("remember") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Login failed.");
        return;
      }
      router.replace("/profile");
      router.refresh();
    } catch {
      setError("Could not reach SKP. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPanel
      title="Welcome back"
      description="Log in with your email, phone number or username."
      footer={<>New to SKP? <Link href="/signup">Create an account</Link></>}
    >
      <form className="auth-form" onSubmit={submit}>
        <label>Email, phone or username<input name="identifier" autoComplete="username" maxLength={254} required /></label>
        <label>Password
          <span className="password-control">
            <input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" minLength={8} maxLength={128} required />
            <button type="button" onClick={() => setShowPassword((value) => !value)}>{showPassword ? "Hide" : "Show"}</button>
          </span>
        </label>
        <div className="auth-options">
          <label className="terms-check"><input name="remember" type="checkbox" /> Remember me</label>
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" disabled={submitting}>{submitting ? "Logging in…" : "Log in"}</button>
      </form>
    </AuthPanel>
  );
}
