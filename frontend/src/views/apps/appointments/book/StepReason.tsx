'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Chip from '@mui/material/Chip'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import FormLabel from '@mui/material/FormLabel'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { useBooking } from './index'

// Icons
const InPersonIcon = () => <i className='tabler-walk text-xl' />
const TelehealthIcon = () => <i className='tabler-video text-xl' />

const reasons = [
  'Routine Checkup',
  'Fever / Cold',
  'Follow-up',
  'Chronic Condition',
  'Urgent Care',
  'Annual Physical',
  'Vaccination',
  'Lab Test Review',
  'Prescription Refill',
  'Other'
]

const StepReason = ({ handleNext }: { handleNext: () => void }) => {
  // Hooks
  const { bookingData, updateBookingData } = useBooking()

  // State
  const [searchTerm, setSearchTerm] = useState('')

  // Filter reasons
  const filteredReasons = reasons.filter(reason => 
    reason.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleReasonSelect = (reason: string) => {
    updateBookingData({ reason })
  }

  const handleVisitTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    updateBookingData({ visitType: event.target.value as 'in-person' | 'telehealth' })
  }

  const isNextDisabled = !bookingData.reason || !bookingData.visitType

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <div className='flex flex-col gap-2'>
          <Typography variant='h4'>What is the reason for your visit?</Typography>
          <Typography variant='body2' color='text.secondary'>
            Select a reason or search for a specific concern.
          </Typography>
        </div>
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CustomTextField
          fullWidth
          placeholder='Search for reason (e.g., Fever, Checkup)'
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <i className='tabler-search text-xl mr-2 text-textSecondary' />
          }}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <div className='flex flex-wrap gap-4'>
          {filteredReasons.map(reason => (
            <Chip
              key={reason}
              label={reason}
              onClick={() => handleReasonSelect(reason)}
              color={bookingData.reason === reason ? 'primary' : 'default'}
              variant={bookingData.reason === reason ? 'filled' : 'outlined'}
              clickable
              className='text-base h-10 px-4'
            />
          ))}
        </div>
      </Grid>

      <Grid size={{ xs: 12 }}>
        <FormControl className='w-full'>
          <FormLabel id='visit-type-label' className='mb-2 font-medium text-textPrimary'>
            Visit Type
          </FormLabel>
          <RadioGroup
            row
            aria-labelledby='visit-type-label'
            name='visit-type'
            value={bookingData.visitType}
            onChange={handleVisitTypeChange}
            className='gap-4'
          >
            <div
              className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${
                bookingData.visitType === 'in-person'
                  ? 'border-primary bg-primaryOpacity'
                  : 'border-divider hover:border-gray-400'
              }`}
              onClick={() => updateBookingData({ visitType: 'in-person' })}
            >
              <Radio value='in-person' sx={{ p: 0 }} />
              <div className='flex items-center gap-2'>
                <InPersonIcon />
                <div>
                  <Typography variant='subtitle1'>In-Person Visit</Typography>
                  <Typography variant='caption' color='text.secondary'>
                    Visit the clinic
                  </Typography>
                </div>
              </div>
            </div>

            <div
              className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${
                bookingData.visitType === 'telehealth'
                  ? 'border-primary bg-primaryOpacity'
                  : 'border-divider hover:border-gray-400'
              }`}
              onClick={() => updateBookingData({ visitType: 'telehealth' })}
            >
              <Radio value='telehealth' sx={{ p: 0 }} />
              <div className='flex items-center gap-2'>
                <TelehealthIcon />
                <div>
                  <Typography variant='subtitle1'>Telemedicine</Typography>
                  <Typography variant='caption' color='text.secondary'>
                    Video consultation
                  </Typography>
                </div>
              </div>
            </div>
          </RadioGroup>
        </FormControl>
      </Grid>

      <Grid size={{ xs: 12 }} className='flex justify-end items-end'>
        <Button
          variant='contained'
          onClick={handleNext}
          disabled={isNextDisabled}
          endIcon={<i className='tabler-arrow-right' />}
        >
          Find Doctor
        </Button>
      </Grid>
    </Grid>
  )
}

export default StepReason
