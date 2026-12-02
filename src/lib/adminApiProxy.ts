import type { NextRequest } from "next/server";

export function getEditorSessionCookie(request: NextRequest) {
  const sessionToken = request.cookies.get("editor_session")?.value;
  return sessionToken ? `editor_session=${sessionToken}` : null;
}
