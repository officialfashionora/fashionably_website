import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    const response = await fetch(
      new URL("/api/public/fashionora-products", apiUrl),
      { cache: "no-store" }
    );
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Public Fashionora products API error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch Fashionora products." },
      { status: 500 }
    );
  }
}
