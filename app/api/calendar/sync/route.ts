import { prisma } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { google } from "googleapis"

export async function POST() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId }
    })

    if (!user?.googleAccessToken) {
      return NextResponse.json({ error: "Calendar not connected" }, { status: 400 })
    }

    const oauth2Client = new google.auth.OAuth2()
    oauth2Client.setCredentials({
      access_token: user.googleAccessToken,
      refresh_token: user.googleRefreshToken
    })

    const calendar = google.calendar({ version: "v3", auth: oauth2Client })

    const events = await calendar.events.list({
      calendarId: "primary",
      timeMin: new Date().toISOString(),
      maxResults: 20,
      singleEvents: true,
      orderBy: "startTime"
    })

    const items = events.data.items || []

    for (const event of items) {
      await prisma.meeting.upsert({
        where: { id: event.id! },
        update: {},
        create: {
          id: event.id!,
          userId: user.id,
          title: event.summary || "No Title",
          meetingUrl: event.hangoutLink || "",
          startTime: new Date(event.start?.dateTime || event.start?.date!)
        }
      })
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error("SYNC ERROR:", error)
    return NextResponse.json({ error: "Calendar sync failed" }, { status: 500 })
  }
}
