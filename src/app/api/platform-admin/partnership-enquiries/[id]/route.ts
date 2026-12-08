import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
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
    const { id } = await context.params;
    const body = await request.json();
    const response = await fetch(
      `${apiUrl}/api/public/partnership-enquiries/admin/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `platform_admin_session=${session}`,
        },
        body: JSON.stringify(body),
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
    console.error("Update partnership enquiry error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update partnership enquiry." },
      { status: 500 }
    );
  }
}
