type SendMeetingSummaryEmailInput = {
  toEmail: string
  summary: string
}

export async function sendMeetingSummaryEmail({
  toEmail,
  summary
}: SendMeetingSummaryEmailInput) {
  console.log("📧 EMAIL SENT (DEMO MODE)")
  console.log("To:", toEmail)
  console.log("Summary:\n", summary)

  await new Promise((res) => setTimeout(res, 1000))
}
