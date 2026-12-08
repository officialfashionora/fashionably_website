import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function forwardCustomerAuthRequest(
  request: NextRequest,
  context: RouteContext,
  method: "GET" | "POST"
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    const { path } = await context.params;
    const route = path.join("/");
    const allowedRoutes = new Set(["login", "register", "logout", "me"]);
    if (
      !allowedRoutes.has(route) ||
      (method === "GET" && route !== "me") ||
      (method === "POST" && route === "me")
    ) {
      return NextResponse.json(
        { success: false, message: "Customer authentication route not found." },
        { status: 404 }
      );
    }

    const customerSession = (await cookies()).get("customer_session")?.value;
    const headers: Record<string, string> = {};
    if (customerSession) {
      headers.Cookie = `customer_session=${customerSession}`;
    }

    const options: RequestInit = {
      method,
      headers,
      cache: "no-store",
    };
    if (method === "POST") {
      headers["Content-Type"] =
        request.headers.get("content-type") || "application/json";
      options.body = await request.text();
    }

    const routePath = path.map((segment) => encodeURIComponent(segment)).join("/");
    const backendResponse = await fetch(
      new URL(`/api/customer/auth/${routePath}`, apiUrl),
      options
    );
    const data = await backendResponse.json();
    const response = NextResponse.json(data, {
      status: backendResponse.status,
    });
    const setCookie = backendResponse.headers.get("set-cookie");
    if (setCookie) {
      response.headers.set("set-cookie", setCookie);
    }
    return response;
  } catch (error) {
    console.error("Customer authentication proxy error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to process customer authentication." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return forwardCustomerAuthRequest(request, context, "GET");
}

export async function POST(request: NextRequest, context: RouteContext) {
  return forwardCustomerAuthRequest(request, context, "POST");
}
