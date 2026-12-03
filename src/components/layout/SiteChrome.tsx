
"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function SiteChrome({
  children,
  header,
  footer,
}: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
}) {
  const pathname = usePathname() || "";

  const isDashboardRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/platform-admin") ||
    pathname === "/influencer" ||
    pathname.startsWith("/influencer/");

  if (isDashboardRoute) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      {children}
      {footer}
    </>
  );
}
