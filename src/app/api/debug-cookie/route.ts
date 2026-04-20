import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "saha_web_session";
const MARKER_COOKIE = "saha_web_marker";

function createSessionValue() {
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const action = url.searchParams.get("action") || "status";

  if (action === "issue") {
    const sessionValue = createSessionValue();
    const response = NextResponse.json({
      ok: true,
      action: "issue",
      message: "Cookie issued",
      sessionPreview: `${sessionValue.slice(0, 14)}...`,
    });

    response.cookies.set({
      name: SESSION_COOKIE,
      value: sessionValue,
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    response.cookies.set({
      name: MARKER_COOKIE,
      value: "issued",
      httpOnly: false,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  }

  const sessionCookie = request.cookies.get(SESSION_COOKIE)?.value || null;
  const markerCookie = request.cookies.get(MARKER_COOKIE)?.value || null;

  return NextResponse.json({
    ok: true,
    action: "status",
    hasSessionCookie: !!sessionCookie,
    hasMarkerCookie: !!markerCookie,
    markerCookieValue: markerCookie,
    sessionPreview: sessionCookie ? `${sessionCookie.slice(0, 14)}...` : null,
  });
}
