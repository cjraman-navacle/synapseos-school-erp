// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

const PastTableFilters = ({ setData, tableData }: { setData: (data: any[]) => void; tableData?: any[] }) => {
  // States
  const [status, setStatus] = useState<string>('')
  const [dateRange, setDateRange] = useState<string>('')
  const [doctor, setDoctor] = useState<string>('')

  useEffect(() => {
    const filteredData = tableData?.filter(appointment => {
      // Status Filter
      if (status && appointment.status !== status) return false
      
      // Doctor Filter
      if (doctor && appointment.doctorName !== doctor) return false
      
      // Date Range Filter (Past Dates)
      if (dateRange) {
          const today = new Date()
          const aptDate = new Date(appointment.date)
          
          if (dateRange === 'last30days') {
              const last30Days = new Date(today)
              last30Days.setDate(today.getDate() - 30)
              if (aptDate < last30Days || aptDate > today) return false
          } else if (dateRange === 'last3months') {
              const last3Months = new Date(today)
              last3Months.setMonth(today.getMonth() - 3)
              if (aptDate < last3Months || aptDate > today) return false
          } else if (dateRange === 'lastyear') {
              const lastYear = new Date(today)
              lastYear.setFullYear(today.getFullYear() - 1)
              if (aptDate < lastYear || aptDate > today) return false
          }
      }

      return true
    })

    setData(filteredData || [])
  }, [status, dateRange, doctor, tableData, setData])

  return (
    <CardContent>
      <Grid container spacing={6}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <CustomTextField
            select
            fullWidth
            id='select-status'
            label='Status'
            value={status}
            onChange={e => setStatus(e.target.value)}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value=''>Select Status</MenuItem>
            <MenuItem value='Cancelled'>Cancelled</MenuItem>
            <MenuItem value='Completed'>Completed</MenuItem>
            <MenuItem value='No Show'>No Show</MenuItem>
          </CustomTextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
           <CustomTextField
            select
            fullWidth
            id='select-date-range'
            label='Date Range'
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value=''>All Past</MenuItem>
            <MenuItem value='last30days'>Last 30 Days</MenuItem>
            <MenuItem value='last3months'>Last 3 Months</MenuItem>
            <MenuItem value='lastyear'>Last Year</MenuItem>
          </CustomTextField>
        </Grid>
         <Grid size={{ xs: 12, sm: 4 }}>
           <CustomTextField
            select
            fullWidth
            id='select-doctor'
            label='Doctor'
            value={doctor}
            onChange={e => setDoctor(e.target.value)}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value=''>All Doctors</MenuItem>
            <MenuItem value='Dr. Sarah Smith'>Dr. Sarah Smith</MenuItem>
            <MenuItem value='Dr. John Doe'>Dr. John Doe</MenuItem>
            <MenuItem value='Dr. Emily Brown'>Dr. Emily Brown</MenuItem>
             <MenuItem value='Dr. Michael Johnson'>Dr. Michael Johnson</MenuItem>
          </CustomTextField>
        </Grid>
      </Grid>
    </CardContent>
  )
}

export default PastTableFilters
