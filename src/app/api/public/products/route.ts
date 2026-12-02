
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured" },
        { status: 500 }
      );
    }

    const query = request.nextUrl.searchParams.toString();
    const response = await fetch(
      `${apiUrl}/api/public/products${query ? `?${query}` : ""}`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Public products API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch public products" },
      { status: 500 }
    );
  }
}
