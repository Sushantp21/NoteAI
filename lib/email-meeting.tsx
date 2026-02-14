import * as React from "react"

interface MeetingEmailProps {
  summary: string
}

export default function MeetingEmail({ summary }: MeetingEmailProps) {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", padding: "20px" }}>
      <h2>📋 Meeting Summary</h2>
      <p>{summary}</p>
      <hr />
      <small>Generated automatically by AI Meeting Bot</small>
    </div>
  )
}
