
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const getBackendUrl = () => process.env.NEXT_PUBLIC_API_URL;

async function getSessionCookie() {
  const cookieStore = await cookies();
  return cookieStore.get("platform_admin_session")?.value;
}

export async function GET(request: NextRequest) {
  try {
    const apiUrl = getBackendUrl();
    const token = await getSessionCookie();

    if (!apiUrl) {
      return NextResponse.json(
        { message: "Backend API URL is not configured" },
        { status: 500 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { message: "Admin session expired. Please log in again." },
        { status: 401 }
      );
    }

    const query = request.nextUrl.search;

    const response = await fetch(
      `${apiUrl}/api/platform-admin/products${query}`,
      {
        method: "GET",
        headers: {
          Cookie: `platform_admin_session=${token}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiUrl = getBackendUrl();
    const token = await getSessionCookie();

    if (!apiUrl) {
      return NextResponse.json(
        { message: "Backend API URL is not configured" },
        { status: 500 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { message: "Admin session expired. Please log in again." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(
      `${apiUrl}/api/platform-admin/products`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `platform_admin_session=${token}`,
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to create product" },
      { status: 500 }
    );
  }
}
