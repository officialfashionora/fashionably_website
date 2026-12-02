import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default function PlatformAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-mist" aria-busy="true">
          <p className="p-6 text-sm text-muted">
            Checking platform administrator session...
          </p>
        </div>
      }
    >
      <AuthenticatedPlatformAdmin>{children}</AuthenticatedPlatformAdmin>
    </Suspense>
  );
}

async function AuthenticatedPlatformAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionToken = (await cookies()).get("platform_admin_session")?.value;
  if (!sessionToken) {
    redirect("/platform-admin/login");
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("Backend API URL is not configured.");
  }

  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/platform-admin/auth/verify`, {
      headers: { cookie: `platform_admin_session=${sessionToken}` },
      cache: "no-store",
    });
  } catch {
    throw new Error("Unable to verify the platform administrator session.");
  }

  if (response.status === 401) {
    redirect("/platform-admin/login");
  }
  if (!response.ok) {
    throw new Error("Unable to verify the platform administrator session.");
  }

  return children;
}
