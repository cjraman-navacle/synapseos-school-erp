'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import Alert from '@mui/material/Alert'

// Component Imports
import MakePayment from '@/views/apps/billing/payment/MakePayment'
import { useBooking } from './index'

type LineItem = {
    id: string
    service: string
    amount: number
  }

const consultationInvoice = {
    patientName: 'John Doe',
    uhid: 'UHID-2026-001',
    invoiceNo: 'INV-2026-995',
    totalAmount: 500.00,
    items: [
      { id: '1', service: 'Consultation - Dr. Sarah Smith', amount: 500.00 }
    ] as LineItem[]
}

const StepPayment = ({ handleNext, handlePrev }: { handleNext: () => void; handlePrev: () => void }) => {
  // Hooks
  const { bookingData } = useBooking()

  return (
    <MakePayment 
        embedded={true}
        invoiceData={consultationInvoice}
        onPaymentSuccess={handleNext}
    />
  )
}

export default StepPayment
