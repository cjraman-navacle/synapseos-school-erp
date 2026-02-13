'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import { useTheme } from '@mui/material/styles'

// Next Imports
import dynamic from 'next/dynamic'

// Third Party Imports
import type { ApexOptions } from 'apexcharts'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'))

const series = [
  {
    name: 'In-person',
    data: [12, 18, 15, 25, 20, 30, 22]
  },
  {
    name: 'Telehealth',
    data: [8, 12, 10, 15, 12, 20, 18]
  }
]

const AppointmentsTrend = () => {
  // Hooks
  const theme = useTheme()

  // Vars
  const disabledText = 'var(--mui-palette-text-disabled)'

  const options: ApexOptions = {
    chart: {
      stacked: true,
      parentHeightOffset: 0,
      toolbar: { show: false },
      sparkline: { enabled: false }
    },
    tooltip: { enabled: true },
    dataLabels: { enabled: false },
    stroke: {
      curve: 'smooth',
      width: 2
    },
    colors: ['var(--mui-palette-primary-main)', 'var(--mui-palette-success-main)'],
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      fontSize: '13px',
      fontFamily: theme.typography.fontFamily,
      labels: { colors: 'var(--mui-palette-text-secondary)' },
      markers: {
        width: 10,
        height: 10,
        offsetY: 1
      },
      itemMargin: {
        horizontal: 10,
        vertical: 5
      }
    },
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      padding: {
        left: 0,
        right: 0,
        bottom: 0
      }
    },
    xaxis: {
      axisTicks: { show: false },
      axisBorder: { show: false },
      categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      labels: {
        style: {
          colors: disabledText,
          fontFamily: theme.typography.fontFamily,
          fontSize: theme.typography.body2.fontSize as string
        }
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: disabledText,
          fontFamily: theme.typography.fontFamily,
          fontSize: theme.typography.body2.fontSize as string
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.5,
        opacityTo: 0,
        stops: [0, 90, 100]
      }
    }
  }

  return (
    <Card>
      <CardHeader 
        title='Appointments Trend' 
        subheader='Weekly Overview'
      />
      <CardContent>
        <AppReactApexCharts type='area' height={300} width='100%' series={series} options={options} />
      </CardContent>
    </Card>
  )
}

export default AppointmentsTrend
