import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getPlatformAdminCookie(request: NextRequest) {
  const token = request.cookies.get("platform_admin_session")?.value;
  return token ? `platform_admin_session=${token}` : null;
}

export async function GET(request: NextRequest) {
  if (!API_URL) {
    return NextResponse.json(
      { success: false, message: "Backend API URL is not configured." },
      { status: 500 }
    );
  }

  const searchParams = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  const search = searchParams.get("search");
  const status = searchParams.get("status");
  if (search) query.set("search", search);
  if (
    status === "draft" ||
    status === "published" ||
    status === "inactive"
  ) {
    query.set("status", status);
  }

  try {
    const response = await fetch(
      `${API_URL}/api/platform-admin/external-affiliate-products?${query.toString()}`,
      {
        headers: {
          cookie: getPlatformAdminCookie(request) || "",
        },
        cache: "no-store",
      }
    );
    const result = await response.json();
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!API_URL) {
    return NextResponse.json(
      { success: false, message: "Backend API URL is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const response = await fetch(
      `${API_URL}/api/platform-admin/external-affiliate-products`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: getPlatformAdminCookie(request) || "",
        },
        body: JSON.stringify(body),
      }
    );
    const result = await response.json();
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}
