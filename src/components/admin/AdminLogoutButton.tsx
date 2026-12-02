"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogoutButton() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/admin/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      router.replace("/admin/login?loggedOut=1");
      router.refresh();
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {error && (
        <span className="text-xs text-red-700" role="alert">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="rounded border border-gray-200 px-3 py-1.5 text-sm text-gray-700 transition hover:border-gray-400 hover:text-black disabled:cursor-wait disabled:opacity-60"
      >
        {loggingOut ? "Signing out..." : "Log out"}
      </button>
    </div>
  );
}
