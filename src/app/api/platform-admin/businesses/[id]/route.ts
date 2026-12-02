
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const getBackendUrl = () => process.env.NEXT_PUBLIC_API_URL;

async function getSessionCookie() {
  const cookieStore = await cookies();
  return cookieStore.get("platform_admin_session")?.value;
}

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getRequestDetails(context: RouteContext) {
  const apiUrl = getBackendUrl();
  const token = await getSessionCookie();
  const { id } = await context.params;

  if (!apiUrl) {
    return { error: "Backend API URL is not configured", status: 500 };
  }

  if (!token) {
    return { error: "Admin session expired. Please log in again.", status: 401 };
  }

  return { apiUrl, token, id };
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const details = await getRequestDetails(context);

    if ("error" in details) {
      return NextResponse.json(
        { message: details.error },
        { status: details.status }
      );
    }

    const response = await fetch(
      `${details.apiUrl}/api/platform-admin/businesses/${details.id}`,
      {
        headers: {
          Cookie: `platform_admin_session=${details.token}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to fetch business" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const details = await getRequestDetails(context);

    if ("error" in details) {
      return NextResponse.json(
        { message: details.error },
        { status: details.status }
      );
    }

    const body = await request.json();

    const response = await fetch(
      `${details.apiUrl}/api/platform-admin/businesses/${details.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: `platform_admin_session=${details.token}`,
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to update business" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const details = await getRequestDetails(context);

    if ("error" in details) {
      return NextResponse.json(
        { message: details.error },
        { status: details.status }
      );
    }

    const response = await fetch(
      `${details.apiUrl}/api/platform-admin/businesses/${details.id}`,
      {
        method: "DELETE",
        headers: {
          Cookie: `platform_admin_session=${details.token}`,
        },
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to delete business" },
      { status: 500 }
    );
  }
}
