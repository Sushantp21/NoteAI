import React from 'react'
import { PastMeeting } from '../hooks/useMeetings'
import { Clock, ExternalLink, Video } from 'lucide-react'
import AttendeeAvatars from './AttendeeAvatars'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'

interface PastMeetingsProps {
    pastMeetings?: PastMeeting[]
    pastLoading: boolean
    onMeetingClick: (id: string) => void
    getAttendeeList: (attendees: any) => string[]
    getInitials: (name: string) => string
}

function PastMeetings({
    pastMeetings = [],
    pastLoading,
    onMeetingClick,
    getAttendeeList,
    getInitials
}: PastMeetingsProps) {

    const safePastMeetings = Array.isArray(pastMeetings) ? pastMeetings : []

    const getStatusStyle = (status?: string) => {
        switch (status) {
            case "recording":
                return "bg-yellow-500/20 text-yellow-400"
            case "processing":
                return "bg-blue-500/20 text-blue-400"
            case "completed":
                return "bg-green-500/20 text-green-400"
            case "failed":
                return "bg-red-500/20 text-red-400"
            default:
                return "bg-gray-500/20 text-gray-400"
        }
    }

    if (pastLoading) {
        return (
            <div className='space-y-4'>
                {[1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className='bg-card rounded-lg p-4 border border-border animate-pulse'
                    >
                        <div className='h-6 bg-muted rounded w-48 mb-4'></div>
                        <div className='h-4 bg-muted rounded w-3/4 mb-2'></div>
                        <div className='h-4 bg-muted rounded w-1/2'></div>
                    </div>
                ))}
            </div>
        )
    }

    if (safePastMeetings.length === 0) {
        return (
            <div className='bg-card rounded-lg p-8 text-center border border-border'>
                <Video className='h-12 w-12 mx-auto text-muted-foreground mb-4' />
                <h3 className='text-lg font-medium mb-2 text-foreground'>
                    No past meetings
                </h3>
                <p className='text-muted-foreground'>
                    Your completed meetings will appear here
                </p>
            </div>
        )
    }

    return (
        <div className='space-y-4'>
            {safePastMeetings.map((meeting) => (
                <div
                    key={meeting.id}
                    className='bg-card rounded-lg p-4 border border-border hover:shadow-md transition-shadow cursor-pointer'
                    onClick={() => onMeetingClick(meeting.id)}
                >
                    <div className='flex justify-between items-start mb-3'>
                        <div className='flex items-center gap-3 flex-1'>
                            <h3 className='font-semibold text-lg text-foreground'>
                                {meeting.title || "Manual Meeting"}
                            </h3>

                            {meeting.attendees && (
                                <AttendeeAvatars
                                    attendees={meeting.attendees}
                                    getAttendeeList={getAttendeeList}
                                    getInitials={getInitials}
                                />
                            )}
                        </div>

                        <span
                            className={`text-xs px-2 py-1 rounded-full ${getStatusStyle(meeting.status)}`}
                        >
                            {meeting.status || "pending"}
                        </span>
                    </div>

                    {meeting.description && (
                        <p className='text-sm text-muted-foreground mb-3'>
                            {meeting.description}
                        </p>
                    )}

                    {meeting.startTime && meeting.endTime && (
                        <div className='text-sm text-muted-foreground mb-3'>
                            <div className='flex items-center gap-2'>
                                <Clock className='h-4 w-4' />
                                <span>
                                    {format(new Date(meeting.startTime), 'PPp')} –{' '}
                                    {format(new Date(meeting.endTime), 'pp')}
                                </span>
                            </div>
                        </div>
                    )}

                    <div
                        className='flex gap-2 mt-4'
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Button
                            className='flex items-center gap-1 px-3 py-1 bg-primary text-primary-foreground text-xs rounded hover:bg-primary/90 h-6'
                            onClick={() => onMeetingClick(meeting.id)}
                        >
                            <ExternalLink className='h-3 w-3' />
                            View Details
                        </Button>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default PastMeetings
