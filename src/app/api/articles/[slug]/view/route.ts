import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const visitorCookie = "fashionora_visitor";
const visitorIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const visitorCookieAge = 30 * 24 * 60 * 60;

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function POST(request: NextRequest, { params }: RouteContext) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json(
      { success: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Server configuration is missing." },
      { status: 500 }
    );
  }

  const { slug } = await params;
  const cookieValue = request.cookies.get(visitorCookie)?.value;
  const requestVisitorId = request.headers.get("x-anonymous-visitor-id");
  const visitorId =
    requestVisitorId && visitorIdPattern.test(requestVisitorId)
      ? requestVisitorId
      : cookieValue && visitorIdPattern.test(cookieValue)
        ? cookieValue
        : randomUUID();

  try {
    const response = await fetch(
      `${apiUrl}/api/articles/${encodeURIComponent(slug)}/view`,
      {
        method: "POST",
        headers: { "x-anonymous-visitor-id": visitorId },
        cache: "no-store",
      }
    );
    const raw = await response.text();
    let data: unknown = { success: response.ok };

    try {
      data = raw ? JSON.parse(raw) : data;
    } catch {
      data = { success: response.ok, message: raw };
    }

    const result = NextResponse.json(data, { status: response.status });
    if (response.ok) {
      result.cookies.set(visitorCookie, visitorId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: visitorCookieAge,
      });
    }

    return result;
  } catch (error) {
    console.error("Unable to record article view:", error);
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}
