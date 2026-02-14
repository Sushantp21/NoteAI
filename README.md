# NoteAI – AI Meeting Assistant

NoteAI is an AI-powered meeting assistant designed to automatically join online meetings, capture conversations, and generate structured summaries, action items, and insights.

The system integrates with Google Calendar to detect upcoming meetings and schedules an automated bot to join meetings at the correct time. During the meeting, NoteAI processes the conversation using AI models, and after the meeting, it delivers summaries via email and through a web dashboard.

---

## ✨ Key Features

- Automatic meeting detection using Google Calendar  
- AI bot that joins Google Meet meetings  
- Meeting transcription with speaker identification  
- AI-generated summaries and action items  
- Post-meeting email summaries  
- Dashboard for past and upcoming meetings  
- Secure authentication using Clerk  

---

## 🧠 How NoteAI Works

1. User connects their Google Calendar  
2. Upcoming meetings are detected automatically  
3. A backend scheduler prepares the meeting bot  
4. The bot joins the meeting at the scheduled time  
5. Audio is processed using AI models  
6. Meeting summaries and action items are generated  
7. Results are emailed and stored in the dashboard  

---

## 🛠️ Tech Stack
Frontend:
- Next.js (App Router)
- React
- TailwindCSS

Backend:
- Next.js API Routes
- Prisma ORM
- PostgreSQL / SQLite (based on local setup)

AI & Processing:
- Deepgram API (Speech-to-Text + Speaker Detection)
- Custom summary generator logic

Email Service:
- Nodemailer (Gmail SMTP)

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository

```bash
git clone <your-repo-url>
cd noteai

npm install

create a file : .env.local

DATABASE_URL="file:./dev.db"

DEEPGRAM_API_KEY=your_deepgram_api_key

GMAIL_USER=your_gmail@gmail.com
GMAIL_PASS=your_gmail_app_password

## DATABASE SETUP
npx prisma generate
npx prisma migrate dev

## FINAL 
npm run dev

link: "http://localhost:3000"

