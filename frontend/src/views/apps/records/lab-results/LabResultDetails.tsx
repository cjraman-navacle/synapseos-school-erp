'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Card from '@mui/material/Card'

// Third Party Imports
import dynamic from 'next/dynamic'

// Styled Component Imports
import AppReactApexCharts from '@/libs/styles/AppReactApexCharts'

// Types


// Dynamic import for ApexCharts to avoid SSR issues
const ReactApexcharts = dynamic(() => import('react-apexcharts'), { ssr: false })

type LabResultDetailsProps = {
  open: boolean
  onClose: () => void
  data: any // using any for now, will refine
}

const LabResultDetails = ({ open, onClose, data }: LabResultDetailsProps) => {
  if (!data) return null

  // Chart Options
  const chartOptions: any = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    colors: ['#3b82f6'],
    stroke: { width: 2, curve: 'smooth' },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'],
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      show: true,
      tickAmount: 5,
      labels: {
        formatter: (value: number) => value.toFixed(1)
      }
    },
    grid: {
      borderColor: '#e5e7eb',
      strokeDashArray: 5,
      padding: { top: -10, bottom: -10 }
    },
     annotations: {
      yaxis: [
        {
          y: 12, // Normal lower bound
          y2: 15.5, // Normal upper bound
          borderColor: '#10b981',
          fillColor: '#10b981',
          opacity: 0.1,
          label: {
            borderColor: '#10b981',
            style: {
              color: '#fff',
              background: '#10b981',
            },
            text: 'Normal Range',
          }
        }
      ]
    }
  }

  const chartSeries = [
    {
      name: data.testName,
      data: [12.8, 12.5, 12.2, 11.8, 11.5, 11.2] // Mock trend data
    }
  ]

  return (
    <Dialog 
        open={open} 
        onClose={onClose} 
        maxWidth='md' 
        fullWidth
        scroll='body'
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', p: 6 }}>
        <Box>
            <Typography variant="h4" className="mb-2">{data.testName}</Typography>
            <Box sx={{ display: 'flex', gap: 4, color: 'text.secondary', fontSize: '0.875rem' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i className="tabler-calendar text-lg" />
                    {data.date}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i className="tabler-user text-lg" />
                    {data.doctor}
                </Box>
                <Chip 
                    label={data.status} 
                    color={data.status === 'Abnormal' ? 'error' : 'success'} 
                    size="small" 
                    variant="tonal"
                />
            </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ top: -10, right: -10, position: 'relative' }}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 6, pt: 0 }}>
        {data.status === 'Abnormal' && (
            <Box sx={{ 
                bgcolor: '#fee2e2', 
                borderLeft: '4px solid #ef4444', 
                p: 4, 
                borderRadius: 1,
                mb: 6
            }}>
                <Typography variant="h6" color="error" sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <i className="tabler-alert-triangle" />
                    Low Hemoglobin Detected
                </Typography>
                <Typography variant="body2" sx={{ color: '#991b1b' }}>
                    Your hemoglobin level is below the normal range. This may indicate anemia. Please consult with your doctor for further evaluation.
                </Typography>
            </Box>
        )}

        {/* Results Table */}
        <Box className="mb-6">
            <Typography variant="h6" className="mb-3">Detailed Results</Typography>
            <table className="w-full border-collapse">
                <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                        <th className="text-left p-3 text-sm font-semibold text-gray-600">Test Component</th>
                        <th className="text-left p-3 text-sm font-semibold text-gray-600">Value</th>
                        <th className="text-left p-3 text-sm font-semibold text-gray-600">Reference Range</th>
                        <th className="text-left p-3 text-sm font-semibold text-gray-600">Flag</th>
                    </tr>
                </thead>
                <tbody>
                     <tr>
                        <td className="p-3 border-b border-gray-100">Hemoglobin</td>
                        <td className="p-3 border-b border-gray-100 text-red-600 font-semibold">11.2 g/dL</td>
                        <td className="p-3 border-b border-gray-100">12.0 – 15.5</td>
                        <td className="p-3 border-b border-gray-100"><Chip label="Low" color="error" size="small" variant="tonal" /></td>
                    </tr>
                    <tr>
                        <td className="p-3 border-b border-gray-100">WBC Count</td>
                        <td className="p-3 border-b border-gray-100 font-medium text-green-600">7.8 x10³</td>
                        <td className="p-3 border-b border-gray-100">4.0 – 11.0</td>
                        <td className="p-3 border-b border-gray-100"><Chip label="Normal" color="success" size="small" variant="tonal" /></td>
                    </tr>
                    {/* Add more rows as needed mock data */}
                </tbody>
            </table>
        </Box>

        {/* Trend Chart */}
        <Box className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
            <Typography variant="h6" className="mb-4 flex items-center justify-center gap-2">
                <i className="tabler-chart-line" />
                Hemoglobin Trend (Last 6 Months)
            </Typography>
             <AppReactApexCharts
                type='line'
                height={250}
                options={chartOptions}
                series={chartSeries}
            />
        </Box>

        {/* Doctor's Comments */}
        <Card variant="outlined" sx={{ p: 4, mb: 2 }}>
            <Typography variant="h6" className="mb-3 flex items-center gap-2">
                <i className="tabler-message-circle-2" />
                Doctor's Comments
            </Typography>
             <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                Patient shows mild anemia. Recommend iron supplementation and follow-up CBC in 4 weeks. 
                Consider dietary modifications including iron-rich foods.
            </Typography>
        </Card>

      </DialogContent>

      <DialogActions sx={{ p: 6, pt: 0, justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" startIcon={<i className="tabler-printer" />}>
            Print
        </Button>
         <Button variant="outlined" startIcon={<i className="tabler-mail" />}>
            Email
        </Button>
        <Button variant="contained" startIcon={<i className="tabler-download" />}>
            Download PDF
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default LabResultDetails
