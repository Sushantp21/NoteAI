import { useAuth } from "@clerk/nextjs"
import { useEffect, useState } from "react"

export interface CalendarEvent {
  id: string
  summary?: string
  start?: {
    dateTime?: string
    date?: string
  }
  attendees?: Array<{ email: string }>
  location?: string
  hangoutLink?: string
  conferenceData?: any
  botScheduled?: boolean
  meetingId?: string
}

export interface PastMeeting {
  id: string
  title: string
  description?: string | null
  meetingUrl: string | null
  startTime: Date
  endTime: Date
  attendees?: any
  transcriptReady: boolean
  recordingUrl?: string | null
  speakers?: any
}

export function useMeetings() {
  const { userId } = useAuth()

  const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([])
  const [pastMeetings, setPastMeetings] = useState<PastMeeting[]>([])
  const [loading, setLoading] = useState(false)
  const [pastLoading, setPastLoading] = useState(false)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')
  const [botToggles, setBotToggles] = useState<{ [key: string]: boolean }>({})
  const [initialLoading, setInitialLoading] = useState(true)

  // 🔑 OWNER LOGIC: fetch immediately when userId exists
  useEffect(() => {
    if (userId) {
      fetchUpcomingEvents()
      fetchPastMeetings()
    }
  }, [userId])

  const fetchUpcomingEvents = async () => {
    setLoading(true)
    setError('')

    try {
      const statusResponse = await fetch('/api/user/calendar-status')
      const statusData = await statusResponse.json()

      if (!statusData.connected) {
        setConnected(false)
        setUpcomingEvents([])
        setError('Calendar not connected for auto-sync. Connect to enable auto syncing.')
        setLoading(false)
        setInitialLoading(false)
        return
      }

      const response = await fetch('/api/meetings/upcoming')
      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Failed to fetch meetings')
        setConnected(false)
        setInitialLoading(false)
        return
      }

      // 🔑 IMPORTANT: owner expects result.events
      setUpcomingEvents(result.events)
      setConnected(result.connected)

      const toggles: { [key: string]: boolean } = {}
      result.events.forEach((event: CalendarEvent) => {
        toggles[event.id] = event.botScheduled ?? true
      })

      setBotToggles(toggles)
    } catch {
      setError('Failed to fetch calendar events. Please try again.')
      setConnected(false)
    }

    setLoading(false)
    setInitialLoading(false)
  }

  const fetchPastMeetings = async () => {
    setPastLoading(true)
    try {
      const response = await fetch('/api/meetings/past')
      const result = await response.json()

      if (response.ok && result.meetings) {
        setPastMeetings(result.meetings)
      }
    } catch (error) {
      console.error('Failed to fetch past meetings', error)
    }
    setPastLoading(false)
  }

  const toggleBot = async (eventId: string) => {
    const event = upcomingEvents.find(e => e.id === eventId)
    if (!event?.meetingId) return

    setBotToggles(prev => ({
      ...prev,
      [eventId]: !prev[eventId],
    }))

    await fetch(`/api/meetings/${event.meetingId}/bot-toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        botScheduled: !botToggles[eventId],
      }),
    })
  }

  const directOAuth = () => {
    window.location.href = '/api/auth/google/direct-connect'
  }

  const getAttendeeList = (attendees: any): string[] => {
    if (!attendees) return []
    try {
      const parsed = JSON.parse(String(attendees))
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      return String(attendees).split(',').map(a => a.trim())
    }
  }

  const getInitials = (name: string): string =>
    name
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)

  return {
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
    getInitials,
  }
}
