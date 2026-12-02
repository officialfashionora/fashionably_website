"use client";

import { usePathname } from "next/navigation";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";

export default function AdminWorkspaceHeader() {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return null;
  }

  return (
    <div className="flex items-center justify-between border-b border-[#e8e8e3] bg-white px-5 py-3 md:px-8">
      <span className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
        Editorial workspace
      </span>
      <AdminLogoutButton />
    </div>
  );
}
