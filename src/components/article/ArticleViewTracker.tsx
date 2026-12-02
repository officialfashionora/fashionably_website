"use client";

import { useEffect } from "react";

const visitorIdKey = "fashionora_visitor_id";
const visitorExpiryKey = "fashionora_visitor_expiry";
const visitorIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const visitorIdLifetime = 30 * 24 * 60 * 60 * 1000;

export default function ArticleViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const now = Date.now();
    let visitorId: string | undefined;

    try {
      const storedId = window.localStorage.getItem(visitorIdKey);
      const expiresAt = Number(
        window.localStorage.getItem(visitorExpiryKey)
      );

      visitorId =
        storedId && visitorIdPattern.test(storedId) && expiresAt > now
          ? storedId
          : crypto.randomUUID();

      window.localStorage.setItem(visitorIdKey, visitorId);
      window.localStorage.setItem(
        visitorExpiryKey,
        String(now + visitorIdLifetime)
      );
    } catch (error) {
      console.error("Unable to persist anonymous visitor ID:", error);
    }

    fetch(`/api/articles/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      cache: "no-store",
      keepalive: true,
      headers: visitorId
        ? { "x-anonymous-visitor-id": visitorId }
        : undefined,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`View tracking failed with status ${response.status}.`);
        }
      })
      .catch((error: unknown) => {
        console.error("Unable to track article view:", error);
      });
  }, [slug]);

  return null;
}
