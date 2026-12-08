import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await context.params;

        const cookieStore = await cookies();
        const session = cookieStore.get("platform_admin_session")?.value;

        if (!session) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;

        const response = await fetch(
            `${baseUrl}/api/platform-admin/commissions/${encodeURIComponent(id)}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: `platform_admin_session=${session}`,
                },
                body: JSON.stringify(body),
                cache: "no-store",
            }
        );

        const text = await response.text();

        return new NextResponse(text, {
            status: response.status,
            headers: {
                "Content-Type": "application/json",
            },
        });
    } catch (error) {
        console.error("Update commission error:", error);

        return NextResponse.json(
            { message: "Unable to update commission status." },
            { status: 500 }
        );
    }
}