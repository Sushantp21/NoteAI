import { prisma } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ connected: false })
    }

    const integration = await prisma.userIntegration.findFirst({
      where: {
        userId: userId,
        platform: "google"
      }
    })

    return NextResponse.json({
      connected: !!integration
    })
  } catch (error) {
    console.error("CALENDAR STATUS ERROR:", error)
    return NextResponse.json(
      { connected: false },
      { status: 500 }
    )
  }
}
