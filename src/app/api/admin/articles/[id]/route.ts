
import { NextRequest, NextResponse } from "next/server";
import { getEditorSessionCookie } from "@/lib/adminApiProxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const { id } = await params;

  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Server configuration is missing." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `${apiUrl}/api/articles/admin/web-stories/${encodeURIComponent(id)}`,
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
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}

// EDIT ARTICLE
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const { id } = await params;

  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Server configuration is missing." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();

    const response = await fetch(
      `${apiUrl}/api/articles/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          cookie: getEditorSessionCookie(request) || "",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}

// PUBLISH ARTICLE
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const { id } = await params;

  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Server configuration is missing." },
      { status: 500 }
    );
  }

  try {
    const body = await request.text();
    const response = await fetch(
      `${apiUrl}/api/articles/${encodeURIComponent(id)}/publish`,
      {
        method: "PATCH",
        headers: {
          cookie: getEditorSessionCookie(request) || "",
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body: body || undefined,
      }
    );

    const raw = await response.text();

    let data: unknown = { success: response.ok };

    try {
      data = raw ? JSON.parse(raw) : data;
    } catch {
      data = { success: response.ok, message: raw };
    }

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}

// DELETE ARTICLE
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const { id } = await params;

  if (!apiUrl) {
    return NextResponse.json(
      { success: false, message: "Server configuration is missing." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `${apiUrl}/api/articles/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: { cookie: getEditorSessionCookie(request) || "" },
      }
    );

    // Backend may return an empty body (e.g. 204)
    const raw = await response.text();
    let data: unknown = { success: response.ok };

    try {
      data = raw ? JSON.parse(raw) : data;
    } catch {
      data = { success: response.ok, message: raw };
    }

    return NextResponse.json(data, {
      status: response.status === 204 ? 200 : response.status,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to the backend." },
      { status: 502 }
    );
  }
}
