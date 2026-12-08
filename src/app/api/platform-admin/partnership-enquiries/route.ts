import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Backend API URL is not configured." },
      { status: 500 }
    );
  }

  const session = (await cookies()).get("platform_admin_session")?.value;

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Admin session expired. Please log in again." },
      { status: 401 }
    );
  }

  try {
    const query = request.nextUrl.searchParams.toString();
    const response = await fetch(
      `${apiUrl}/api/public/partnership-enquiries/admin${query ? `?${query}` : ""}`,
      {
        headers: {
          Cookie: `platform_admin_session=${session}`,
        },
        cache: "no-store",
      }
    );

    return new NextResponse(await response.text(), {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") || "application/json",
      },
    });
  } catch (error) {
    console.error("Fetch partnership enquiries error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch partnership enquiries." },
      { status: 500 }
    );
  }
}
