import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function POST(
  _req: Request,
  { params }: { params: { meetingId: string } }
) {
  const meeting = await prisma.meeting.findUnique({
    where: { id: params.meetingId }
  })

  if (!meeting) {
    return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
  }

  console.log("🤖 BOT JOINING:", meeting.meetingUrl)

  // DEMO MODE
  return NextResponse.json({ success: true })
}
