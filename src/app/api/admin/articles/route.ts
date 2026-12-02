
import { NextRequest, NextResponse } from "next/server";
import { getEditorSessionCookie } from "@/lib/adminApiProxy";

export async function GET(request: NextRequest) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Server configuration is missing." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${apiUrl}/api/articles/admin`, {
      headers: {
        cookie: getEditorSessionCookie(request) || "",
      },
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}

export async function POST(request: NextRequest) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Server configuration is missing." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();

    const response = await fetch(`${apiUrl}/api/articles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: getEditorSessionCookie(request) || "",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}

