
import { NextRequest, NextResponse } from "next/server";
import { getEditorSessionCookie } from "@/lib/adminApiProxy";

export async function GET(request: NextRequest) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      {
        success: false,
        message: "Server configuration is missing.",
      },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `${apiUrl}/api/articles/admin/web-stories`,
      {
        headers: {
          cookie: getEditorSessionCookie(request) || "",
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Web Stories API proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to the backend.",
      },
      { status: 502 }
    );
  }
}
