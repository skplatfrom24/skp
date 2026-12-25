"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthPanel } from "@/components/auth-panel";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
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
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("fullName"),
          username: form.get("username"),
          email: form.get("email"),
          phone: form.get("phone"),
          country: form.get("country"),
          gender: form.get("gender"),
          password,
          termsAccepted: form.get("termsAccepted") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Registration failed.");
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
      title="Create your account"
      description="Join SKP and choose the account type that fits you."
      footer={<>Already registered? <Link href="/login">Log in</Link></>}
    >
      <form className="auth-form" onSubmit={submit}>
        <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={80} required /></label>
        <label>Username<input name="username" autoComplete="username" minLength={3} maxLength={24} pattern="[A-Za-z0-9._]+" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={24} required /></label>
        <label>Country<input name="country" autoComplete="country-name" minLength={2} maxLength={80} required /></label>
        <label>Account type
          <select name="gender" defaultValue="" required>
            <option value="" disabled>Select account type</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </label>
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
        <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
        <label className="terms-check"><input name="termsAccepted" type="checkbox" required /> I agree to the Terms and Privacy Policy.</label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" disabled={submitting}>{submitting ? "Creating account…" : "Create account"}</button>
      </form>
    </AuthPanel>
  );
}
