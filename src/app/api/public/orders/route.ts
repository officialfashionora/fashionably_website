
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    const customerSession = (await cookies()).get("customer_session")?.value;

    if (!customerSession) {
      return NextResponse.json(
        { success: false, message: "Please sign in to view your orders." },
        { status: 401 }
      );
    }

    const response = await fetch(
      new URL("/api/public/orders/my-orders", apiUrl),
      {
        method: "GET",
        headers: {
          Cookie: `customer_session=${customerSession}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("My orders proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch your orders.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const customerSession = (await cookies()).get("customer_session")?.value;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (customerSession) {
      headers.Cookie = `customer_session=${customerSession}`;
    }

    const response = await fetch(
      new URL("/api/public/orders", apiUrl),
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Public order proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your order. Please try again.",
      },
      { status: 500 }
    );
  }
}
