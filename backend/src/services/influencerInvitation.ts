import { Resend } from "resend";

type InvitationResult =
    | { status: "sent" }
    | { status: "unconfigured" }
    | { status: "failed" };

function escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[character];
    });
}

export async function sendInfluencerSetupInvitation(
    email: string,
    name: string,
    token: string
): Promise<InvitationResult> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.INFLUENCER_INVITE_FROM_EMAIL;
    const publicAppUrl = process.env.PUBLIC_APP_URL;

    if (!apiKey || !from || !publicAppUrl) {
        return { status: "unconfigured" };
    }

    let setupUrl: URL;
    try {
        const baseUrl = new URL(publicAppUrl);
        if (
            !["http:", "https:"].includes(baseUrl.protocol) ||
            baseUrl.username ||
            baseUrl.password
        ) {
            return { status: "unconfigured" };
        }
        setupUrl = new URL("/influencer/setup", baseUrl);
        setupUrl.searchParams.set("token", token);
    } catch {
        return { status: "unconfigured" };
    }

    try {
        const client = new Resend(apiKey);
        const result = await client.emails.send({
            from,
            to: email,
            subject: "Set up your Fashionora influencer account",
            text: `Hello ${name},\n\nUse this one-time link within 24 hours to set your Fashionora influencer account password:\n${setupUrl.toString()}\n\nIf you did not expect this invitation, you can ignore this email.`,
            html: `<p>Hello ${escapeHtml(name)},</p><p>Use this one-time link within 24 hours to set your Fashionora influencer account password:</p><p><a href="${escapeHtml(setupUrl.toString())}">Set up your account</a></p><p>If you did not expect this invitation, you can ignore this email.</p>`,
        });

        if (result.error) {
            console.error("Influencer invitation delivery failed.");
            return { status: "failed" };
        }

        return { status: "sent" };
    } catch {
        console.error("Influencer invitation delivery failed.");
        return { status: "failed" };
    }
}
