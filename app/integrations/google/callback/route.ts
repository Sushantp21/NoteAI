import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error) {
    console.error("Google OAuth error:", error);
    return NextResponse.redirect(new URL("/settings?google=error", req.url));
  }

  if (!code) {
    console.error("No code returned from Google");
    return NextResponse.redirect(new URL("/settings?google=missing_code", req.url));
  }

  console.log("✅ Google OAuth code received:", code);

  // Token exchange will come later
  return NextResponse.redirect(new URL("/settings?google=success", req.url));
}
