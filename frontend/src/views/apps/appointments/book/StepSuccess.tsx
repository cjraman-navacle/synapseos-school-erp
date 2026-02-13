'use client'

// React Imports
import Link from 'next/link'

// MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Avatar from '@mui/material/Avatar'

// Component Imports
import { useBooking } from './index'

const StepSuccess = () => {
    const { bookingData } = useBooking()

    // Mock confirmation IDs
    const aptId = 'APT-' + Math.floor(Math.random() * 100000)
    const payId = 'PAY-' + Math.floor(Math.random() * 100000)

  return (
    <Grid container spacing={6} className='justify-center text-center'>
      <Grid size={{ xs: 12, md: 8 }}>
         <div className='flex flex-col items-center gap-6 mb-8'>
             <div className='rounded-full bg-success/10 p-6 animate-bounce'>
                <i className='tabler-circle-check-filled text-6xl text-success' />
             </div>
             <div>
                <Typography variant='h3' className='mb-2'>Booking Confirmed!</Typography>
                <Typography variant='body1' color='text.secondary'>
                    Your appointment has been successfully booked. A confirmation email has been sent to <strong>{bookingData.patientDetails?.email}</strong>.
                </Typography>
             </div>
         </div>

         <Card className='mb-8 text-left'>
             <CardContent>
                 <Grid container spacing={4}>
                     <Grid size={{ xs: 12, sm: 6 }}>
                         <Typography variant='overline' color='text.secondary'>Appointment ID</Typography>
                         <Typography variant='h6' color='primary'>{aptId}</Typography>
                     </Grid>
                     <Grid size={{ xs: 12, sm: 6 }}>
                         <Typography variant='overline' color='text.secondary'>Transaction ID</Typography>
                         <Typography variant='h6'>{payId}</Typography>
                     </Grid>

                     <Grid size={{ xs: 12 }}><Divider /></Grid>

                     <Grid size={{ xs: 12, sm: 6 }}>
                         <Typography variant='overline' color='text.secondary'>Doctor</Typography>
                         <div className='flex items-center gap-2 mt-1'>
                             <Avatar src='/images/avatars/1.png' sx={{ width: 24, height: 24 }} />
                             <Typography variant='subtitle1'>Dr. Sarah Smith</Typography>
                         </div>
                     </Grid>
                     <Grid size={{ xs: 12, sm: 6 }}>
                         <Typography variant='overline' color='text.secondary'>Date & Time</Typography>
                         <div className='flex items-center gap-2 mt-1'>
                             <i className='tabler-calendar text-textSecondary' />
                             <Typography variant='subtitle1'>
                                 {bookingData.date?.toLocaleDateString()} at {bookingData.timeSlot}
                             </Typography>
                         </div>
                     </Grid>
                 </Grid>
             </CardContent>
         </Card>

         <div className='flex flex-col sm:flex-row gap-4 justify-center'>
             <Button variant='contained' component={Link} href='/en/appointments/upcoming' startIcon={<i className='tabler-calendar' />}>
                 View My Appointments
             </Button>
             <Button variant='tonal' color='secondary' startIcon={<i className='tabler-download' />}>
                 Download Receipt
             </Button>
             <Button variant='outlined' component={Link} href='/en/dashboards/ecommerce' startIcon={<i className='tabler-home' />}>
                 Back to Dashboard
             </Button>
         </div>
      </Grid>
    </Grid>
  )
}

export default StepSuccess
