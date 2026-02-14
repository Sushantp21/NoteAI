'use client'

import React, { useState } from 'react'
import { useMeetings } from './hooks/useMeetings'
import { useRouter } from 'next/navigation'
import PastMeetings from './components/PastMeetings'
import UpcomingMeetings from './components/UpcomingMeetings'

function Home() {
  const {
    userId,
    upcomingEvents,
    pastMeetings,
    loading,
    pastLoading,
    connected,
    error,
    botToggles,
    initialLoading,
    fetchUpcomingEvents,
    fetchPastMeetings,
    toggleBot,
    directOAuth,
    getAttendeeList,
    getInitials
  } = useMeetings()

  const router = useRouter()

  const [meetingUrl, setMeetingUrl] = useState("")
  const [joining, setJoining] = useState(false)

  const [recording, setRecording] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)

  /* ---------------- MANUAL JOIN ---------------- */

  const handleManualJoin = async () => {
    if (!meetingUrl || !userId) {
      alert("Meeting link or user not available")
      return
    }

    setJoining(true)

    try {
      const res = await fetch("/api/meetings/join-manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingUrl,
          userId
        }),
      })

      const data = await res.json()

      if (data.success) {
        alert("🤖 Bot is joining the meeting!")
        setMeetingUrl("")
        fetchPastMeetings()
      } else {
        alert("Failed to start bot")
      }
    } catch (err) {
      console.error(err)
      alert("Something went wrong")
    }

    setJoining(false)
  }

  /* ---------------- START RECORDING ---------------- */

  const startRecording = async () => {
    if (!userId) return

    try {
      const res = await fetch("/api/meetings/join-manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingUrl: "Manual Recording",
          userId
        }),
      })

      const data = await res.json()

      if (!data.meetingId) {
        alert("Failed to create meeting")
        return
      }

      // 🎤 Get microphone audio
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: true
      })

      // 🔊 Get tab/system audio
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      })

      // Merge both streams
      const combinedStream = new MediaStream([
        ...micStream.getAudioTracks(),
        ...displayStream.getAudioTracks()
      ])

      const recorder = new MediaRecorder(combinedStream)
      const chunks: Blob[] = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" })

        const formData = new FormData()
        formData.append("audio", blob)
        formData.append("meetingId", data.meetingId)

        await fetch("/api/meetings/transcribe", {
          method: "POST",
          body: formData,
        })

        fetchPastMeetings()
      }

      recorder.start()
      setMediaRecorder(recorder)
      setRecording(true)

    } catch (error) {
      console.error(error)
      alert("Recording failed")
    }
  }

  /* ---------------- STOP RECORDING ---------------- */

  const stopRecording = () => {
    mediaRecorder?.stop()
    setRecording(false)
  }

  const handleMeetingClick = (meetingId: string) => {
    router.push(`/meeting/${meetingId}`)
  }

  if (!userId) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex gap-6 p-6">

        {/* LEFT SIDE */}
        <div className="flex-1">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground">
              Past Meetings
            </h2>
          </div>

          <PastMeetings
            pastMeetings={pastMeetings}
            pastLoading={pastLoading}
            onMeetingClick={handleMeetingClick}
            getAttendeeList={getAttendeeList}
            getInitials={getInitials}
          />
        </div>

        {/* DIVIDER */}
        <div className="w-px bg-border" />

        {/* RIGHT SIDE */}
        <div className="w-96">
          <div className="sticky top-6 space-y-6">

            <UpcomingMeetings
              upcomingEvents={upcomingEvents}
              connected={connected}
              error={error}
              loading={loading}
              initialLoading={initialLoading}
              botToggles={botToggles}
              onRefresh={fetchUpcomingEvents}
              onToggleBot={toggleBot}
              onConnectCalendar={directOAuth}
            />

            {/* MANUAL JOIN */}
            <div className="border rounded-lg p-4 bg-card shadow-sm">
              <h3 className="text-lg font-semibold mb-3">
                Manual Meeting Join
              </h3>

              <input
                type="text"
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                className="w-full border rounded p-2 text-sm"
              />

              <button
                onClick={handleManualJoin}
                disabled={joining}
                className="w-full bg-blue-600 text-white mt-3 py-2 rounded hover:bg-blue-700 transition"
              >
                {joining ? "Joining..." : "Join with Bot"}
              </button>
            </div>

            {/* RECORDING */}
            <div className="border rounded-lg p-4 bg-card shadow-sm">
              <h3 className="text-lg font-semibold mb-3">
                Record Meeting (Advanced)
              </h3>

              {!recording ? (
                <button
                  onClick={startRecording}
                  className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
                >
                  🎙 Start Recording
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
                >
                  ⏹ Stop Recording
                </button>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default Home
