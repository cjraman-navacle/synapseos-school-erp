// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

const TableFilters = ({ setData, tableData }: { setData: (data: any[]) => void; tableData?: any[] }) => {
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
      
      // Date Range Filter (Mock Implementation)
      if (dateRange) {
          const today = new Date()
          const aptDate = new Date(appointment.date)
          
          if (dateRange === 'today') {
              if (aptDate.toDateString() !== today.toDateString()) return false
          } else if (dateRange === '7days') {
              const next7Days = new Date(today)
              next7Days.setDate(today.getDate() + 7)
              if (aptDate < today || aptDate > next7Days) return false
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
            <MenuItem value='Confirmed'>Confirmed</MenuItem>
            <MenuItem value='Rescheduled'>Rescheduled</MenuItem>
            <MenuItem value='Cancelled'>Cancelled</MenuItem>
            <MenuItem value='Completed'>Completed</MenuItem>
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
            <MenuItem value=''>All Upcoming</MenuItem>
            <MenuItem value='today'>Today</MenuItem>
            <MenuItem value='7days'>Next 7 Days</MenuItem>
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

export default TableFilters
