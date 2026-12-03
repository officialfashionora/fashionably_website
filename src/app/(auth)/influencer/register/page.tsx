"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type SocialProfile = {
  platform: string;
  url: string;
};

type RegistrationResponse = {
  success?: boolean;
  message?: string;
};

export default function InfluencerRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [socialMedia, setSocialMedia] = useState<SocialProfile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function updateSocial(
    index: number,
    key: keyof SocialProfile,
    value: string
  ) {
    setSocialMedia((profiles) =>
      profiles.map((profile, currentIndex) =>
        currentIndex === index ? { ...profile, [key]: value } : profile
      )
    );
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/influencer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, socialMedia }),
      });
      const result: RegistrationResponse = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit your application.");
      }

      setPassword("");
      setConfirmPassword("");
      setSuccess(
        result.message ||
          "Your application is pending review. You can sign in after approval."
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5 py-12 text-ink">
      <section className="w-full max-w-2xl border border-line bg-paper p-6 sm:p-9">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
          Fashionora
        </p>
        <h1 className="mt-4 font-display text-3xl">Influencer registration</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Create your account and submit your profile for Platform Admin
          approval. You can sign in after your application is approved.
        </p>

        {success ? (
          <div className="mt-7 border border-line bg-mist p-5">
            <p role="status" className="text-sm leading-6">
              {success}
            </p>
            <Link
              href="/influencer/login"
              className="mt-4 inline-block text-sm font-medium underline underline-offset-4"
            >
              Go to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={submitRegistration} className="mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-medium">
                  Name
                </label>
                <input
                  id="name"
                  autoComplete="name"
                  maxLength={120}
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink"
                />
                <p className="mt-1 text-xs text-muted">
                  Use 12–128 characters.
                </p>
              </div>
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium"
                >
                  Confirm password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink"
                />
              </div>
            </div>

            <section className="border-t border-line pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium">Social media details</h2>
                  <p className="mt-1 text-xs text-muted">
                    Add up to 10 public profile links.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={socialMedia.length >= 10}
                  onClick={() =>
                    setSocialMedia((profiles) => [
                      ...profiles,
                      { platform: "", url: "" },
                    ])
                  }
                  className="border border-line px-3 py-2 text-xs transition hover:border-ink disabled:opacity-50"
                >
                  Add profile
                </button>
              </div>
              {socialMedia.length > 0 && (
                <div className="mt-4 space-y-3">
                  {socialMedia.map((profile, index) => (
                    <div
                      key={index}
                      className="grid gap-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto]"
                    >
                      <input
                        aria-label="Social media platform"
                        required
                        maxLength={40}
                        placeholder="Platform"
                        value={profile.platform}
                        onChange={(event) =>
                          updateSocial(index, "platform", event.target.value)
                        }
                        className="w-full border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-ink"
                      />
                      <input
                        aria-label="Social media profile URL"
                        type="url"
                        required
                        maxLength={2048}
                        placeholder="https://"
                        value={profile.url}
                        onChange={(event) =>
                          updateSocial(index, "url", event.target.value)
                        }
                        className="w-full border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-ink"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSocialMedia((profiles) =>
                            profiles.filter(
                              (_profile, profileIndex) => profileIndex !== index
                            )
                          )
                        }
                        className="px-2 text-xs text-muted hover:text-ink"
                        aria-label="Remove social media profile"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {error && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-night px-5 py-3.5 text-sm font-medium text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit application"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          Already registered?{" "}
          <Link
            href="/influencer/login"
            className="font-medium text-ink underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
