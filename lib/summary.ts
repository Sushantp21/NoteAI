import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function generateSummary(transcript: string) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a professional meeting assistant."
      },
      {
        role: "user",
        content: `Summarize this meeting transcript:\n\n${transcript}`
      }
    ]
  })

  return response.choices[0].message.content
}
