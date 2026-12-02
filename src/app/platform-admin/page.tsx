
import AdminDashboardShell from "@/components/platform-admin/AdminDashboardShell";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function PlatformAdminDashboard() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("platform_admin_session")?.value;

  // No Admin session: return to login
  if (!sessionToken) {
    redirect("/platform-admin/login");
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("Backend API URL is not configured.");
  }

  // Verify the Admin session with the backend
  try {
    const response = await fetch(
      `${apiUrl}/api/platform-admin/auth/verify`,
      {
        method: "GET",
        headers: {
          Cookie: `platform_admin_session=${sessionToken}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      redirect("/platform-admin/login");
    }
  } catch {
    redirect("/platform-admin/login");
  }

  return (
    <AdminDashboardShell />
  );
}
