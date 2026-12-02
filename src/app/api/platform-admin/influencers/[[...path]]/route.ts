import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

type RouteContext = {
  params: Promise<{ path?: string[] }>;
};

async function forwardInfluencerRequest(
  request: NextRequest,
  context: RouteContext,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const token = (await cookies()).get("platform_admin_session")?.value;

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

    const { path = [] } = await context.params;
    const routePath = path.map((segment) => encodeURIComponent(segment)).join("/");
    const url = new URL(
      `/api/platform-admin/influencers${routePath ? `/${routePath}` : ""}`,
      apiUrl
    );
    url.search = request.nextUrl.search;

    const headers: Record<string, string> = {
      Cookie: `platform_admin_session=${token}`,
    };
    const options: RequestInit = {
      method,
      headers,
      cache: "no-store",
    };

    if (method !== "GET" && method !== "DELETE") {
      headers["Content-Type"] =
        request.headers.get("content-type") || "application/json";
      options.body = await request.text();
    }

    const response = await fetch(url, options);
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to process influencer request." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return forwardInfluencerRequest(request, context, "GET");
}

export async function POST(request: NextRequest, context: RouteContext) {
  return forwardInfluencerRequest(request, context, "POST");
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return forwardInfluencerRequest(request, context, "PUT");
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return forwardInfluencerRequest(request, context, "PATCH");
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return forwardInfluencerRequest(request, context, "DELETE");
}
