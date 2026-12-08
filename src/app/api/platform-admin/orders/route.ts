
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const cookieStore = await cookies();
    const token = cookieStore.get("platform_admin_session")?.value;

    if (!apiUrl) {
      return NextResponse.json(
        { message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { message: "Admin session expired. Please log in again." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${apiUrl}/api/platform-admin/orders${request.nextUrl.search}`,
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
      { message: "Unable to fetch orders." },
      { status: 500 }
    );
  }
}
