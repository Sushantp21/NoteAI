import { prisma } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

export async function GET() {
  const { userId } = await auth()

  if (!userId) {
    return NextResponse.json([])
  }

  const user = await prisma.user.findUnique({
    where: { clerkId: userId }
  })

  if (!user) {
    return NextResponse.json([])
  }

  const meetings = await prisma.meeting.findMany({
    where: {
      userId: user.id,
      startTime: {
        gte: new Date()
      }
    },
    orderBy: {
      startTime: "asc"
    }
  })

  return NextResponse.json(meetings)
}
