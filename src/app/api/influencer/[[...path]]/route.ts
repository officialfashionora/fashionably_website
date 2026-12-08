import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

type RouteContext = {
  params: Promise<{ path?: string[] }>;
};

async function forwardInfluencerRequest(
  request: NextRequest,
  context: RouteContext,
  method: "GET" | "POST" | "PUT"
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    const { path = [] } = await context.params;
    if (path.length === 0) {
      return NextResponse.json(
        { success: false, message: "Influencer API route not found." },
        { status: 404 }
      );
    }
    const route = path.join("/");
    const allowedRoutes = new Set([
      "auth/login",
      "auth/logout",
      "auth/me",
      "products",
      "profile",
      "password",
      "commissions",
      "conversions",
      "performance",
    ]);
    if (!allowedRoutes.has(route)) {
      return NextResponse.json(
        { success: false, message: "Influencer API route not found." },
        { status: 404 }
      );
    }

    const influencerSession = (await cookies()).get("influencer_session")?.value;
    const routePath = path.map((segment) => encodeURIComponent(segment)).join("/");
    const url = new URL(`/api/influencer/${routePath}`, apiUrl);
    url.search = request.nextUrl.search;

    const headers: Record<string, string> = {};
    if (influencerSession) {
      headers.Cookie = `influencer_session=${influencerSession}`;
    }

    const options: RequestInit = {
      method,
      headers,
      cache: "no-store",
    };
    if (method !== "GET") {
      headers["Content-Type"] =
        request.headers.get("content-type") || "application/json";
      options.body = await request.text();
    }

    const backendResponse = await fetch(url, options);
    const data = await backendResponse.json();
    const response = NextResponse.json(data, {
      status: backendResponse.status,
    });
    const setCookie = backendResponse.headers.get("set-cookie");
    if (setCookie) {
      response.headers.set("set-cookie", setCookie);
    }
    return response;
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
