import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminWorkspaceHeader from "@/components/admin/AdminWorkspaceHeader";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f7f5]" aria-busy="true">
          <p className="p-6 text-sm text-gray-500">Checking editor session...</p>
        </div>
      }
    >
      <AuthenticatedWorkspace>{children}</AuthenticatedWorkspace>
    </Suspense>
  );
}

async function AuthenticatedWorkspace({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionToken = (await cookies()).get("editor_session")?.value;
  if (!sessionToken) {
    redirect("/admin/login");
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("Backend API URL is not configured.");
  }

  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/admin/auth/verify`, {
      headers: { cookie: `editor_session=${sessionToken}` },
      cache: "no-store",
    });
  } catch {
    throw new Error("Unable to verify the editor session.");
  }

  if (response.status === 401) {
    redirect("/admin/login");
  }
  if (!response.ok) {
    throw new Error("Unable to verify the editor session.");
  }

  return (
    <>
      <AdminWorkspaceHeader />
      {children}
    </>
  );
}
