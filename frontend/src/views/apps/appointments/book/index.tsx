'use client'

// React Imports
import { useState, createContext, useContext } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import MuiStepper from '@mui/material/Stepper'
import { styled } from '@mui/material/styles'
import type { StepperProps } from '@mui/material/Stepper'

// Component Imports
import StepReason from './StepReason'
import StepDoctor from './StepDoctor'
import StepDateTime from './StepDateTime'
import StepDetails from './StepDetails'
import StepPayment from './StepPayment'
import StepSuccess from './StepSuccess'
import DirectionalIcon from '@components/DirectionalIcon'
import PageHeader from '@/components/PageHeader'

// Styled Component Imports
import StepperWrapper from '@core/styles/stepper'

// Context for Booking Data
type BookingData = {
  reason: string
  visitType: 'in-person' | 'telehealth'
  doctorId: string | null
  date: Date | null
  timeSlot: string | null
  patientDetails: any
  paymentDetails: any
}

const initialBookingData: BookingData = {
  reason: '',
  visitType: 'in-person',
  doctorId: null,
  date: null,
  timeSlot: null,
  patientDetails: {},
  paymentDetails: {}
}

const BookingContext = createContext<{
  bookingData: BookingData
  updateBookingData: (data: Partial<BookingData>) => void
}>({
  bookingData: initialBookingData,
  updateBookingData: () => {}
})

export const useBooking = () => useContext(BookingContext)

// Vars
const steps = [
  {
    title: 'Reason',
    icon: 'tabler-stethoscope'
  },
  {
    title: 'Doctor',
    icon: 'tabler-stethoscope'
  },
  {
    title: 'Date & Time',
    icon: 'tabler-calendar-time'
  },
  {
    title: 'Details',
    icon: 'tabler-clipboard-list'
  },
  {
    title: 'Payment',
    icon: 'tabler-credit-card'
  },
  {
    title: 'Confirmation',
    icon: 'tabler-check'
  }
]

// Styled Components
const Stepper = styled(MuiStepper)<StepperProps>(({ theme }) => ({
  justifyContent: 'center',
  '& .MuiStep-root': {
    '& + i': {
      display: 'none',
      color: 'var(--mui-palette-text-secondary) !important'
    },
    '& .MuiStepLabel-label': {
      display: 'flex',
      cursor: 'pointer',
      alignItems: 'center',
      paddingBlock: theme.spacing(5),
      svg: {
        fontSize: '1.5rem',
        marginInline: theme.spacing(1.5),
        color: 'var(--mui-palette-text-primary)'
      },
      '&.Mui-active, &.Mui-completed': {
        '& .MuiTypography-root': {
          color: 'var(--mui-palette-primary-main)'
        },
        '& svg': {
          color: 'var(--mui-palette-primary-main) !important'
        }
      }
    },
    '&.Mui-completed + i': {
      color: 'var(--mui-palette-primary-main) !important'
    },

    [theme.breakpoints.up('md')]: {
      paddingBottom: 0,
      '& + i': {
        display: 'block'
      },
      '& .MuiStepLabel-label': {
        display: 'block'
      }
    }
  }
}))

const AppointmentBookingWizard = () => {
  // States
  const [activeStep, setActiveStep] = useState<number>(0)
  const [bookingData, setBookingData] = useState<BookingData>(initialBookingData)

  const handleNext = () => {
    setActiveStep(activeStep + 1)
  }

  const handlePrev = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1)
    }
  }

  const updateBookingData = (data: Partial<BookingData>) => {
    setBookingData(prev => ({ ...prev, ...data }))
  }

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return <StepReason handleNext={handleNext} />
      case 1:
        return <StepDoctor handleNext={handleNext} handlePrev={handlePrev} />
      case 2:
        return <StepDateTime handleNext={handleNext} handlePrev={handlePrev} />
      case 3:
        return <StepDetails handleNext={handleNext} handlePrev={handlePrev} />
      case 4:
        return <StepPayment handleNext={handleNext} handlePrev={handlePrev} />
      case 5:
        return <StepSuccess />
      default:
        return null
    }
  }

  return (
    <BookingContext.Provider value={{ bookingData, updateBookingData }}>
      <PageHeader title='Book New Appointment' subtitle='Follow the steps to schedule a visit.' />
      <Card>
        <CardContent>
          <StepperWrapper>
            <Stepper
              activeStep={activeStep}
              connector={
                <DirectionalIcon
                  ltrIconClass='tabler-chevron-right'
                  rtlIconClass='tabler-chevron-left'
                  className='mli-12 hidden md:block text-xl'
                />
              }
            >
              {steps.map((step, index) => {
                return (
                  <Step key={index} completed={activeStep > index}>
                    <StepLabel icon={<></>} className='text-center'>
                      <i className={`${step.icon}`} />
                      <Typography className='step-title'>{step.title}</Typography>
                    </StepLabel>
                  </Step>
                )
              })}
            </Stepper>
          </StepperWrapper>
        </CardContent>
        <Divider />
        <CardContent>{getStepContent(activeStep)}</CardContent>
      </Card>
    </BookingContext.Provider>
  )
}

export default AppointmentBookingWizard
