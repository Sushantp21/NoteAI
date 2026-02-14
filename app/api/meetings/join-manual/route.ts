import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const { meetingUrl, userId } = await req.json()

    if (!userId) {
      return NextResponse.json(
        { error: "UserId required" },
        { status: 400 }
      )
    }

    // Create meeting row
    const meeting = await prisma.meeting.create({
      data: {
        userId,
        meetingUrl: meetingUrl || "Manual Recording",
        title: "Manual Recording",
        status: "recording",
        isFromCalendar: false,
      },
    })

    return NextResponse.json({
      success: true,
      meetingId: meeting.id,
    })

  } catch (error) {
    console.error("Manual join error:", error)
    return NextResponse.json(
      { error: "Failed to create meeting" },
      { status: 500 }
    )
  }
}
