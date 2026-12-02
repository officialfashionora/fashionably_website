
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function forwardRequest(
  request: NextRequest,
  context: RouteContext,
  method: "GET" | "PUT" | "DELETE"
) {
  try {
    const { id } = await context.params;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    const cookieStore = await cookies();
    const token = cookieStore.get("platform_admin_session")?.value;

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

    const headers: Record<string, string> = {
      Cookie: `platform_admin_session=${token}`,
    };

    const options: RequestInit = {
      method,
      headers,
      cache: "no-store",
    };

    if (method === "PUT") {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(await request.json());
    }

    const response = await fetch(
      `${apiUrl}/api/platform-admin/products/${encodeURIComponent(id)}`,
      options
    );

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to process product request" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return forwardRequest(request, context, "GET");
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return forwardRequest(request, context, "PUT");
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return forwardRequest(request, context, "DELETE");
}
