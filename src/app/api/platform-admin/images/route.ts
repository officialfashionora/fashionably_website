
import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const response = await fetch(
      `${API_URL}/api/platform-admin/images`,
      {
        method: "POST",
        headers: {
          Cookie: request.headers.get("cookie") || "",
        },
        body: formData,
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Image upload proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to upload images.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await fetch(
      `${API_URL}/api/platform-admin/images`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: request.headers.get("cookie") || "",
        },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Image cleanup proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to clean up images.",
      },
      { status: 500 }
    );
  }
}