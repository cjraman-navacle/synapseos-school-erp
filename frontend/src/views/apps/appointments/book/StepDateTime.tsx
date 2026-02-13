'use client'

// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import { styled, alpha, useTheme } from '@mui/material/styles'

// Third-party Imports
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import classnames from 'classnames'

// Component Imports
import { useBooking } from './index'

// --- Styled Components ---

const CalendarContainer = styled('div')(({ theme }) => ({
  height: '100%',
  '& .fc': {
    '--fc-border-color': 'transparent',
    '--fc-today-bg-color': 'transparent', // Custom handling
    fontFamily: 'inherit',
    height: '100%'
  },
  '& .fc-toolbar-title': {
    fontSize: '1.25rem',
    fontWeight: 600,
    color: theme.palette.text.primary
  },
  '& .fc-col-header-cell-cushion': {
    color: theme.palette.text.secondary,
    fontWeight: 500,
    textTransform: 'uppercase',
    fontSize: '0.75rem',
    letterSpacing: '1px',
    paddingBottom: theme.spacing(2),
    textDecoration: 'none !important'
  },
  '& .fc-daygrid-day-number': {
    color: theme.palette.text.primary,
    textDecoration: 'none !important',
    fontSize: '0.9rem',
    padding: theme.spacing(1),
    fontWeight: 500
  },
  '& .fc-daygrid-day': {
    borderColor: 'transparent !important'
  },
  '& .fc-daygrid-day-frame': {
    cursor: 'pointer',
    borderRadius: theme.shape.borderRadius,
    transition: 'all 0.2s',
    margin: '2px', // gap between cells
    '&:hover': {
      backgroundColor: theme.palette.action.hover
    }
  },
  '& .fc-scrollgrid': {
    borderColor: 'transparent !important'
  },
  // Custom Status Classes
  '& .calendar-day-selected': {
     backgroundColor: `${theme.palette.primary.main} !important`,
     boxShadow: theme.shadows[4],
     color: `${theme.palette.primary.contrastText} !important`,
     '& .fc-daygrid-day-number': {
        color: `${theme.palette.primary.contrastText} !important`
     },
     '&:hover': {
        backgroundColor: `${theme.palette.primary.dark} !important`
     }
  },
  '& .calendar-day-today': {
     border: `1px solid ${theme.palette.primary.main} !important`
  },
  '& .calendar-day-unavailable': {
      backgroundColor: theme.palette.action.disabledBackground,
      cursor: 'not-allowed !important',
      opacity: 0.5,
      '&:hover': {
        backgroundColor: theme.palette.action.disabledBackground
      }
  },
  '& .calendar-day-limited': {
      '&:after': {
          content: '"Only 2 left"',
          display: 'block',
          fontSize: '0.65rem',
          color: theme.palette.warning.main,
          fontWeight: 'bold',
          textAlign: 'center',
          marginTop: '-4px'
      }
  },
  '& .calendar-day-full': {
      '& .fc-daygrid-day-number': {
          textDecoration: 'line-through !important',
          color: theme.palette.error.main
      },
      '&:after': {
          content: '""',
          display: 'block',
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: theme.palette.error.main,
          margin: '0 auto',
          marginTop: '4px'
      }
  }
}))

const TimeSlotCard = styled('div')<{ selected?: boolean; disabled?: boolean }>(({ theme, selected, disabled }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  border: `1px solid ${selected ? theme.palette.primary.main : theme.palette.divider}`,
  backgroundColor: selected ? alpha(theme.palette.primary.main, 0.04) : theme.palette.background.paper,
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.6 : 1,
  transition: 'all 0.2s ease-in-out',
  height: '100%',
  '&:hover': {
    borderColor: !disabled ? theme.palette.primary.main : undefined,
    boxShadow: !disabled ? theme.shadows[2] : undefined,
    transform: !disabled ? 'translateY(-2px)' : undefined
  }
}))

// --- Mock Data & Helpers ---

type TimeSlot = {
  id: string
  time: string
  period: 'morning' | 'afternoon' | 'evening'
  status: 'available' | 'full' | 'limited'
  isPopular: boolean
}

const generateTimeSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = []
  const startHour = 9
  const endHour = 19 // 7 PM

  for (let h = startHour; h < endHour; h++) {
    for (const m of [0, 30]) {
      const timeStr = new Date(0, 0, 0, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      let period: 'morning' | 'afternoon' | 'evening' = 'morning'
      if (h >= 12 && h < 17) period = 'afternoon'
      if (h >= 17) period = 'evening'

      // Mock status
      const rand = Math.random()
      let status: 'available' | 'full' | 'limited' = 'available'
      if (rand > 0.85) status = 'full'
      else if (rand > 0.70) status = 'limited'

      slots.push({
        id: `${h}-${m}`,
        time: timeStr,
        period,
        status,
        isPopular: Math.random() > 0.9
      })
    }
  }
  return slots
}

const StepDateTime = ({ handleNext, handlePrev }: { handleNext: () => void; handlePrev: () => void }) => {
  // Hooks
  const { bookingData, updateBookingData } = useBooking()
  const theme = useTheme()

  // State
  const [selectedDate, setSelectedDate] = useState<Date | null>(bookingData.date || new Date())
  const [selectedSlot, setSelectedSlot] = useState<string | null>(bookingData.timeSlot)
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [activeFilter, setActiveFilter] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all')
  const [loading, setLoading] = useState(false)
  const [dateStatuses, setDateStatuses] = useState<Record<string, string>>({})

  // Init Data (Generate statuses for next 45 days)
  useEffect(() => {
    const statuses: Record<string, string> = {}
    const today = new Date()
    
    // Previous days unavailable
    // Note: handled by minDate check usually, but for visualization:
    
    for(let i=0; i<45; i++) {
        const d = new Date()
        d.setDate(today.getDate() + i)
        const key = d.toDateString() // Simple key

        // Random logic
        const rand = Math.random()
        let status = 'available'
        if (i > 0 && rand > 0.9) status = 'full'
        else if (i > 0 && rand > 0.75) status = 'limited'
        else if (d.getDay() === 0) status = 'unavailable' // Sundays closed example

        statuses[key] = status
    }
    setDateStatuses(statuses)
  }, [])

  // Fetch Slots on Date Change
  useEffect(() => {
    if (selectedDate) {
        setLoading(true)
        setSelectedSlot(null) // Reset slot
        updateBookingData({ date: selectedDate })
        
        // Simulate network
        setTimeout(() => {
            setSlots(generateTimeSlots())
            setLoading(false)
        }, 500)
    }
  }, [selectedDate])

  const handleDateClick = (arg: any) => {
    const status = dateStatuses[arg.date.toDateString()]
    // Prevent clicking unavailable/full dates
    if (status === 'unavailable' || status === 'full') return 
    
    // Prevent clicking past dates (FullCalendar might allowing clicking today+past if logic not strict)
    if (arg.date < new Date(new Date().setHours(0,0,0,0))) return

    setSelectedDate(arg.date)
  }

  const handleSlotClick = (slot: TimeSlot) => {
    if (slot.status === 'full') return
    setSelectedSlot(slot.time)
    updateBookingData({ timeSlot: slot.time })
  }

  // Render Helpers
  const renderStatusBadge = (slot: TimeSlot) => {
      if (slot.status === 'full') return <Chip label="Full" size="small" color="error" variant="tonal" className="h-6 text-xs" />
      if (slot.status === 'limited') return <Chip label="Fast Filling" size="small" color="warning" variant="tonal" className="h-6 text-xs" />
      if (slot.isPopular) return <Chip label="Popular" size="small" color="info" variant="tonal" className="h-6 text-xs" />
      return <div className="h-6" /> // spacer
  }

  const filteredPeriods = activeFilter === 'all' 
    ? ['morning', 'afternoon', 'evening'] 
    : [activeFilter]

  return (
    <Box className='relative pb-16'> {/* PB for sticky bar */}
        <div className='flex flex-col md:flex-row gap-6 min-h-[600px] w-full'>
            
            {/* --- LEFT COLUMN: CALENDAR (60%) --- */}
            <div className='w-full md:w-[60%] flex flex-col'>
                <Card className='h-full border shadow-sm'>
                    <CardContent className='p-6 h-full flex flex-col'>
                        <Typography variant='h5' className='mb-4 font-semibold'>
                            Select Date
                        </Typography>
                        
                        <div className='flex-grow relative'>
                            <CalendarContainer>
                                <FullCalendar
                                    plugins={[dayGridPlugin, interactionPlugin]}
                                    initialView="dayGridMonth"
                                    headerToolbar={{
                                        left: 'prev',
                                        center: 'title',
                                        right: 'next'
                                    }}
                                    height="100%"
                                    dateClick={handleDateClick}
                                    dayCellClassNames={(arg) => {
                                        const classes = []
                                        const dateStr = arg.date.toDateString()
                                        const todayStr = new Date().toDateString()
                                        const status = dateStatuses[dateStr] || 'available'
                                        
                                        // Selected
                                        if (selectedDate && dateStr === selectedDate.toDateString()) {
                                            classes.push('calendar-day-selected')
                                        } 
                                        // Today
                                        else if (dateStr === todayStr) {
                                            classes.push('calendar-day-today')
                                        }

                                        // Status Mocking
                                        if (arg.date < new Date(new Date().setHours(0,0,0,0))) {
                                            classes.push('calendar-day-unavailable')
                                        } else {
                                            if (status === 'full') classes.push('calendar-day-full')
                                            if (status === 'limited') classes.push('calendar-day-limited')
                                            if (status === 'unavailable') classes.push('calendar-day-unavailable')
                                        }

                                        return classes
                                    }}
                                />
                            </CalendarContainer>
                        </div>

                        {/* Calendar Legend */}
                        <div className='mt-6 pt-4 border-t flex gap-6 justify-center'>
                             <div className='flex items-center gap-2'>
                                 <div className='w-2 h-2 rounded-full border border-primary bg-primary bg-opacity-10' />
                                 <Typography variant='caption' color='text.secondary'>Selected</Typography>
                             </div>
                             <div className='flex items-center gap-2'>
                                 <div className='w-3 h-3 rounded border border-primary' />
                                 <Typography variant='caption' color='text.secondary'>Today</Typography>
                             </div>
                             <div className='flex items-center gap-2'>
                                 <Typography variant='caption' className='text-warning font-bold'>Limited</Typography>
                             </div>
                             <div className='flex items-center gap-2'>
                                 <Typography variant='caption' className='text-error line-through'>Full</Typography>
                             </div>
                        </div>

                    </CardContent>
                </Card>
            </div>

            {/* --- RIGHT COLUMN: TIME SLOTS (40%) --- */}
            <div className='w-full md:w-[40%] flex flex-col'>
                <Card className='h-full border shadow-sm bg-gray-50/50'>
                    <CardContent className='p-0 h-full flex flex-col'>
                        {/* Header */}
                        <div className='p-6 border-b bg-white'>
                             <div className='flex justify-between items-start mb-2'>
                                 <div>
                                    <Typography variant='h6' className='mb-1'>
                                        {selectedDate?.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                        30 min duration • Timezone: Asia/Kolkata
                                    </Typography>
                                 </div>
                             </div>

                             {/* Filters */}
                             <div className='flex gap-2 mt-4 overflow-x-auto no-scrollbar'>
                                {['all', 'morning', 'afternoon', 'evening'].map(filter => (
                                    <Chip 
                                        key={filter}
                                        label={filter === 'all' ? 'All Times' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                                        onClick={() => setActiveFilter(filter as any)}
                                        color={activeFilter === filter ? 'primary' : 'default'}
                                        variant={activeFilter === filter ? 'filled' : 'outlined'}
                                        clickable
                                        className='capitalize'
                                        size='small'
                                    />
                                ))}
                             </div>
                        </div>

                        {/* Slots */}
                        <div className='flex-grow overflow-y-auto p-6 custom-scrollbar' style={{ maxHeight: '550px' }}>
                            {loading ? (
                                <div className='space-y-3'>
                                    {[1,2,3,4].map(i => <Skeleton key={i} variant="rectangular" height={80} className='rounded-lg' />)}
                                </div>
                            ) : (
                                <div className='flex flex-col gap-6'>
                                     {selectedDate && dateStatuses[selectedDate.toDateString()] === 'full' ? (
                                         <Box className='text-center py-10'>
                                             <Typography color='error'>No slots available for this date.</Typography>
                                         </Box>
                                     ) : (
                                         filteredPeriods.map(period => {
                                             const periodSlots = slots.filter(s => s.period === period)
                                             if (periodSlots.length === 0) return null
    
                                             return (
                                                 <div key={period}>
                                                     <Typography variant='caption' className='uppercase font-bold text-textDisabled mb-3 block tracking-wider'>
                                                         {period}
                                                     </Typography>
                                                     <div className='grid grid-cols-2 gap-3'>
                                                         {periodSlots.map(slot => (
                                                             <div key={slot.id} onClick={() => handleSlotClick(slot)}>
                                                                 <TimeSlotCard selected={selectedSlot === slot.time} disabled={slot.status === 'full'}>
                                                                     <Typography variant='subtitle1' className='font-bold' color={selectedSlot === slot.time ? 'primary' : 'textPrimary'}>
                                                                         {slot.time}
                                                                     </Typography>
                                                                     <div className='mt-2'>
                                                                        {renderStatusBadge(slot)}
                                                                     </div>
                                                                 </TimeSlotCard>
                                                             </div>
                                                         ))}
                                                     </div>
                                                 </div>
                                             )
                                         })
                                     )}
                                     {slots.length === 0 && !loading && dateStatuses[selectedDate?.toDateString() || ''] !== 'full' && (
                                         <Typography variant='body2' className='text-center text-textDisabled'>Select a date to view slots</Typography>
                                     )}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

        </div>

        {/* Sticky Action Footer */}
        <Box className='fixed bottom-0 left-0 right-0 p-4 bg-white border-t z-50 flex justify-end gap-3 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] md:pl-[260px]'> 
             <div className='container mx-auto max-w-7xl flex justify-between items-center'>
                 <div className='hidden sm:flex flex-col'>
                    <Typography variant='caption' color='text.secondary'>Selected Time</Typography>
                    <Typography variant='subtitle1' className='font-bold'>
                        {selectedSlot ? `${selectedDate?.toLocaleDateString()} at ${selectedSlot}` : 'None selected'}
                    </Typography>
                 </div>
                 <div className='flex gap-3'>
                     <Button variant='tonal' color='secondary' onClick={handlePrev} startIcon={<i className='tabler-arrow-left' />}>
                        Back
                     </Button>
                     <Button 
                        variant='contained' 
                        onClick={handleNext} 
                        disabled={!selectedSlot}
                        endIcon={<i className='tabler-arrow-right' />}
                     >
                        Confirm Booking
                     </Button>
                 </div>
             </div>
        </Box>
    </Box>
  )
}

export default StepDateTime
