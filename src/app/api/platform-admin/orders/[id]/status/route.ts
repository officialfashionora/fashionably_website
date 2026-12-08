
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("platform_admin_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Admin session expired. Please log in again." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const response = await fetch(
      `${apiUrl}/api/platform-admin/orders/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Cookie: `platform_admin_session=${token}`,
        },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const responseText = await response.text();

    if (!responseText.trim()) {
      return NextResponse.json(
        { success: response.ok, message: response.ok
          ? "Order status updated."
          : "Backend returned an empty response." },
        { status: response.ok ? 200 : response.status }
      );
    }

    try {
      const data = JSON.parse(responseText);
      return NextResponse.json(data, { status: response.status });
    } catch {
      console.error("Order status backend response:", responseText.slice(0, 500));

      return NextResponse.json(
        {
          success: false,
          message: "Backend returned an invalid response.",
        },
        { status: response.status >= 400 ? response.status : 502 }
      );
    }
  } catch (error) {
    console.error("Order status proxy error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update order status." },
      { status: 500 }
    );
  }
}
