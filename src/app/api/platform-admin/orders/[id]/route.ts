
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function forwardRequest(
  id: string,
  endpoint: string,
  method: "GET" | "PATCH",
  body?: unknown
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const cookieStore = await cookies();
    const token = cookieStore.get("platform_admin_session")?.value;

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Admin session expired. Please log in again." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${apiUrl}/api/platform-admin/orders/${encodeURIComponent(id)}${endpoint}`,
      {
        method,
        headers: {
          Cookie: `platform_admin_session=${token}`,
          Accept: "application/json",
          ...(body !== undefined
            ? { "Content-Type": "application/json" }
            : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        cache: "no-store",
      }
    );

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      console.error("Order API returned non-JSON:", {
        status: response.status,
        url: response.url,
        response: responseText.slice(0, 500),
      });

      return NextResponse.json(
        {
          success: false,
          message: "Backend returned an HTML or invalid response. Check the backend route and server logs.",
          backendStatus: response.status,
        },
        { status: response.status >= 400 ? response.status : 502 }
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Order proxy error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process order request." },
      { status: 500 }
    );
  }
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;
  return forwardRequest(id, "", "GET");
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;
  const body = await request.json();

  return forwardRequest(id, "/status", "PATCH", body);
}
