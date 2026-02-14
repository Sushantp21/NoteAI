// @ts-nocheck
import { NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { prisma } from "@/lib/db"

export async function GET() {
  try {
    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let user = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id }
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: clerkUser.id,
          clerkId: clerkUser.id,
          email: clerkUser.emailAddresses?.[0]?.emailAddress ?? null,
          name: clerkUser.firstName ?? "User",
          meetingsThisMonth: 0,
          chatMessagesToday: 0
        }
      })
    }

    return NextResponse.json({
      meetingsThisMonth: user.meetingsThisMonth ?? 0,
      chatMessagesToday: user.chatMessagesToday ?? 0
    })
  } catch (err) {
    console.error("USAGE API ERROR:", err)
    return NextResponse.json(
      { meetingsThisMonth: 0, chatMessagesToday: 0 },
      { status: 200 }
    )
  }
}
