import { prisma } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { google } from "googleapis"

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")

    if (!code) {
      return NextResponse.json({ error: "Missing authorization code" }, { status: 400 })
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    )

    const { tokens } = await oauth2Client.getToken(code)

    await prisma.user.update({
      where: { clerkId: userId },
      data: {
        googleAccessToken: tokens.access_token,
        googleRefreshToken: tokens.refresh_token,
        calendarConnected: true
      }
    })

    const origin = new URL(request.url).origin
    return NextResponse.redirect(`${origin}/home?connected=google`)

  } catch (error) {
    console.error("GOOGLE CALLBACK ERROR:", error)
    return NextResponse.json({ error: "Google OAuth failed" }, { status: 500 })
  }
}
