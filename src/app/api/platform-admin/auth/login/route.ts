
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { message: "Backend API URL is not configured" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${apiUrl}/api/platform-admin/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    const result = NextResponse.json(data, {
      status: response.status,
    });

    const setCookie = response.headers.get("set-cookie");

    if (setCookie) {
      result.headers.set("set-cookie", setCookie);
    }

    return result;
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the backend" },
      { status: 500 }
    );
  }
}
