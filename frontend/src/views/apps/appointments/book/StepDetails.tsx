'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Avatar from '@mui/material/Avatar'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { useBooking } from './index'

const StepDetails = ({ handleNext, handlePrev }: { handleNext: () => void; handlePrev: () => void }) => {
  // Hooks
  const { bookingData, updateBookingData } = useBooking()

  // State
  const [details, setDetails] = useState({
    firstName: 'John', // Pre-filled for demo
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 0123-4567',
    notes: ''
  })
  const [isFirstTime, setIsFirstTime] = useState(false)

  const handleChange = (field: string, value: string) => {
    setDetails(prev => ({ ...prev, [field]: value }))
  }

  const handleDetailsSubmit = () => {
    updateBookingData({ patientDetails: { ...details, isFirstTime } })
    handleNext()
  }

  // Helper to find doctor details (mock)
  // In a real app, this would come from a comprehensive doctor query or the doctor object itself would be stored
  const selectedDoctor = bookingData.doctorId ? {
      name: 'Dr. Sarah Smith', // Mocking for display since we only stored ID
      image: '/images/avatars/1.png',
      specialty: 'Cardiologist',
      location: 'Main Clinic, Room 302'
  } : null

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12, md: 8 }}>
        <div className='flex flex-col gap-6'>
            <div className='flex flex-col gap-2'>
                <Typography variant='h4'>Patient Details</Typography>
                <Typography variant='body2' color='text.secondary'>
                    Please review and verify your personal information.
                </Typography>
            </div>

            <Grid container spacing={4}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                        fullWidth
                        label='First Name'
                        value={details.firstName}
                        onChange={e => handleChange('firstName', e.target.value)}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                        fullWidth
                        label='Last Name'
                        value={details.lastName}
                        onChange={e => handleChange('lastName', e.target.value)}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                        fullWidth
                        label='Email'
                        value={details.email}
                        onChange={e => handleChange('email', e.target.value)}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                        fullWidth
                        label='Phone Number'
                        value={details.phone}
                        onChange={e => handleChange('phone', e.target.value)}
                    />
                </Grid>
                <Grid size={{ xs: 12 }}>
                     <FormControlLabel
                        control={<Checkbox checked={isFirstTime} onChange={e => setIsFirstTime(e.target.checked)} />}
                        label='I am a new patient (First time visit)'
                    />
                </Grid>
               

            </Grid>
             <Grid size={{ xs: 12 }}>
                    <CustomTextField
                        fullWidth
                        multiline
                        rows={4}
                        label='Reason for Visit / Symptoms (Optional)'
                        placeholder='Describe your symptoms or any specific concerns...'
                        value={details.notes}
                        onChange={e => handleChange('notes', e.target.value)}
                    />
                </Grid>
        </div>
      </Grid>

      <Grid size={{ xs: 12, md: 4 }}>
        <Card className='bg-primaryOpacity'>
            <CardContent className='flex flex-col gap-4'>
                <Typography variant='h5' color='primary.main'>Booking Summary</Typography>
                
                {selectedDoctor && (
                    <div className='flex items-center gap-3 bg-paper p-3 rounded shadow-sm'>
                        <Avatar src={selectedDoctor.image} />
                        <div>
                            <Typography variant='subtitle1'>{selectedDoctor.name}</Typography>
                            <Typography variant='caption'>{selectedDoctor.specialty}</Typography>
                        </div>
                    </div>
                )}

                <Divider />

                <div className='flex flex-col gap-2'>
                    <div className='flex justify-between'>
                        <Typography color='text.secondary'>Date:</Typography>
                        <Typography variant='subtitle2'>
                            {bookingData.date?.toLocaleDateString()}
                        </Typography>
                    </div>
                    <div className='flex justify-between'>
                         <Typography color='text.secondary'>Time:</Typography>
                         <Typography variant='subtitle2'>{bookingData.timeSlot}</Typography>
                    </div>
                    <div className='flex justify-between'>
                         <Typography color='text.secondary'>Type:</Typography>
                         <Chip 
                            label={bookingData.visitType === 'telehealth' ? 'Telemedicine' : 'In-Person'} 
                            size='small' 
                            color={bookingData.visitType === 'telehealth' ? 'success' : 'info'} 
                            variant='tonal'
                        />
                    </div>
                     <div className='flex justify-between'>
                         <Typography color='text.secondary'>Reason:</Typography>
                         <Typography variant='subtitle2'>{bookingData.reason}</Typography>
                    </div>
                </div>

                <Divider />

                <div className='flex justify-between items-center'>
                    <Typography variant='h6'>Estimated Cost</Typography>
                    <Typography variant='h5' color='primary'>$150.00</Typography>
                </div>
            </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12 }} sx={{ mt: 6 }} className='flex justify-between items-center w-full'>
        <Button
          variant='tonal'
          color='secondary'
          onClick={handlePrev}
          startIcon={<i className='tabler-arrow-left' />}
        >
          Back
        </Button>
        <Button
          variant='contained'
          onClick={handleDetailsSubmit}
          endIcon={<i className='tabler-arrow-right' />}
        >
          Proceed to Payment
        </Button>
      </Grid>
    </Grid>
  )
}

export default StepDetails
