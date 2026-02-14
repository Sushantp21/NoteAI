import puppeteer from "puppeteer"
import path from "path"
import { PrismaClient } from "@prisma/client"
import { convertSpeechToText } from "./speechToText"
import { generateSummary } from "./summary"

const prisma = new PrismaClient()

export async function joinMeet(meetLink: string, meetingId: string) {
  const browser = await puppeteer.launch({
    headless: false,
    userDataDir: "./bot-profile",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-notifications",
      "--disable-infobars",
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--mute-audio",
    ],
  })

  try {
    const page = await browser.newPage()
    page.setDefaultNavigationTimeout(0)

    console.log("🌐 Opening meeting:", meetLink)

    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: "recording" },
    })

    await page.goto(meetLink, {
      waitUntil: "domcontentloaded",
      timeout: 0,
    })

    // Wait for page to stabilize
    await page.waitForSelector("body", { timeout: 15000 })
    await sleep(10000)

    /* ---------- PRE JOIN ---------- */

    await safeClick(page, 'button[aria-label*="microphone"]')
    await safeClick(page, 'button[aria-label*="camera"]')

    // 🔥 SAFER JOIN LOGIC
    await clickJoinButton(page)

    await sleep(15000)

    console.log("🎙 Simulating meeting recording...")
    await sleep(25000)

    /* ---------- PROCESSING ---------- */

    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: "processing" },
    })

    const audioPath = path.join(process.cwd(), "meeting.wav")

    const transcript = await convertSpeechToText(audioPath)
    console.log("📝 Transcript Generated:\n", transcript)

    const summary = await generateSummary(transcript || "") || ""

    console.log("📄 Summary Generated:\n", summary)

    await prisma.meeting.update({
      where: { id: meetingId },
      data: {
        transcript,
        summary,
        status: "completed",
      },
    })

    console.log("✅ Bot session completed")
  } catch (error) {
    console.error("❌ Bot failed:", error)

    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: "failed" },
    })
  } finally {
    await browser.close()
  }
}

/* ---------------- HELPERS ---------------- */

async function clickJoinButton(page: any) {
  try {
    // Wait until any join button appears
    await page.waitForFunction(() => {
      return Array.from(document.querySelectorAll("button"))
        .some(btn =>
          btn.textContent?.toLowerCase().includes("ask to join") ||
          btn.textContent?.toLowerCase().includes("join now")
        )
    }, { timeout: 15000 })

    const buttons = await page.$$("button")

    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn)

      if (
        text?.toLowerCase().includes("ask to join") ||
        text?.toLowerCase().includes("join now")
      ) {
        await btn.click()
        console.log("🤖 Clicked join button")
        return
      }
    }

    console.log("⚠️ Join button not found")
  } catch {
    console.log("⚠️ Could not detect join button")
  }
}

async function safeClick(page: any, selector: string) {
  try {
    await page.waitForSelector(selector, { timeout: 5000 })
    await page.click(selector)
    await sleep(1000)
  } catch {
    console.log(`⚠️ Button not found: ${selector}`)
  }
}

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms))
}
