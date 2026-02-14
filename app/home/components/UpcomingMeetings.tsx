import React from 'react'
import { CalendarEvent } from '../hooks/useMeetings'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Clock } from 'lucide-react'
import { format } from 'date-fns'

interface UpcomingMeetingsProps {
  upcomingEvents?: CalendarEvent[]
  connected: boolean
  error?: string
  loading: boolean
  initialLoading: boolean
  botToggles: { [key: string]: boolean }
  onRefresh: () => void
  onToggleBot: (eventId: string) => void
  onConnectCalendar: () => void
}

function UpcomingMeetings({
  upcomingEvents,
  connected,
  error,
  loading,
  initialLoading,
  botToggles,
  onRefresh,
  onToggleBot,
  onConnectCalendar
}: UpcomingMeetingsProps) {

  // ✅ ALWAYS normalize to array
  const safeEvents: CalendarEvent[] = Array.isArray(upcomingEvents)
    ? upcomingEvents
    : []

  const eventCount = safeEvents.length

  return (
    <div>
      <div className='flex justify-between items-center mb-6'>
        <h2 className='text-xl font-bold text-foreground'>Upcoming</h2>
        <span className='text-sm text-muted-foreground'>
          ({eventCount})
        </span>
      </div>

      {/* ✅ SHOW ERROR ONLY IF CONNECTED AND REAL ERROR */}
      {connected && error && (
        <div className='bg-destructive/15 border border-destructive/20 text-destructive px-4 py-3 rounded-2xl mb-6 text-sm'>
          {error}
        </div>
      )}

      {/* 🔄 Initial skeleton */}
      {initialLoading ? (
        <div className='bg-card rounded-lg p-6 border border-border'>
          <div className='animate-pulse'>
            <div className='w-12 h-12 mx-auto bg-muted rounded-full mb-3'></div>
            <div className='h-4 bg-muted rounded w-3/4 mx-auto mb-2'></div>
            <div className='h-3 bg-muted rounded w-1/2 mx-auto mb-4'></div>
            <div className='h-8 bg-muted rounded w-full'></div>
          </div>
        </div>

      ) : !connected ? (
        /* 🔌 Calendar not connected */
        <div className='bg-card rounded-lg p-6 text-center border border-border'>
          <div className='w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-3'>
            📆
          </div>
          <h3 className='font-semibold mb-2 text-foreground text-sm'>
            Connect Calendar
          </h3>
          <p className='text-muted-foreground mb-4 text-xs'>
            Connect Google Calendar to see upcoming meetings
          </p>

          <Button
            onClick={onConnectCalendar}
            disabled={loading}
            className='w-full px-4 py-2 text-sm'
          >
            {loading ? 'Connecting...' : 'Connect Google Calendar'}
          </Button>
        </div>

      ) : eventCount === 0 ? (
        /* ✅ EMPTY IS VALID */
        <div className='bg-card rounded-lg p-6 text-center border border-border'>
          <h3 className='font-medium mb-2 text-foreground text-sm'>
            No upcoming meetings
          </h3>
          <p className='text-muted-foreground text-xs'>
            Your calendar is clear!
          </p>

          <Button
            onClick={onRefresh}
            disabled={loading}
            className='mt-4 w-full text-sm'
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>

      ) : (
        /* 📅 EVENTS LIST */
        <div className='space-y-3'>
          <Button
            className='w-full px-3 py-2 bg-muted rounded-lg text-sm mb-4'
            onClick={onRefresh}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </Button>

          {safeEvents.map((event) => (
            <div
              key={event.id}
              className='bg-card rounded-lg p-3 border border-border relative'
            >
              <div className='absolute top-3 right-3'>
                <Switch
                  checked={!!botToggles[event.id]}
                  onCheckedChange={() => onToggleBot(event.id)}
                />
              </div>

              <h4 className='font-medium text-sm mb-2 pr-12'>
                {event.summary || 'No Title'}
              </h4>

              <div className='space-y-1 text-xs text-muted-foreground'>
                <div className='flex items-center gap-1'>
                  <Clock className='w-3 h-3' />
                  {event.start?.dateTime || event.start?.date ? (
                    format(
                      new Date(
                        event.start.dateTime ??
                        event.start.date ??
                        new Date()
                      ),
                      'MMM d, h:mm a'
                    )
                  ) : (
                    'Time not available'
                  )}
                </div>

                {Array.isArray(event.attendees) && (
                  <div>👥 {event.attendees.length} attendees</div>
                )}
              </div>

              {(event.hangoutLink || event.location) && (
                <a
                  href={event.hangoutLink || event.location}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <Button className='mt-2 w-full h-6 text-xs'>
                    Join Meeting
                  </Button>
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default UpcomingMeetings
