import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get("platform_admin_session")?.value;

        if (!session) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const query = request.nextUrl.searchParams.toString();
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;

        const response = await fetch(
            `${baseUrl}/api/platform-admin/commissions${query ? `?${query}` : ""}`,
            {
                method: "GET",
                headers: {
                    Cookie: `platform_admin_session=${session}`,
                },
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
        console.error("Fetch commissions error:", error);

        return NextResponse.json(
            { message: "Unable to fetch commissions." },
            { status: 500 }
        );
    }
}