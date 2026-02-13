'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'))

const series = [45, 15, 40] // Normal, Abnormal, Pending

const TestResultsSummary = () => {
  // Hook
  const theme = useTheme()

  // Vars
  const textSecondary = 'var(--mui-palette-text-secondary)'
  const primaryColor = 'var(--mui-palette-primary-main)'
  const successColor = 'var(--mui-palette-success-main)'
  const errorColor = 'var(--mui-palette-error-main)'
  const warningColor = 'var(--mui-palette-warning-main)'

  const options: ApexOptions = {
    colors: [successColor, errorColor, warningColor],
    stroke: { width: 0 },
    legend: { 
      show: true,
      position: 'bottom',
      fontFamily: theme.typography.fontFamily,
      labels: { colors: textSecondary }
    },
    tooltip: { enabled: true },
    dataLabels: { enabled: false },
    labels: ['Normal', 'Abnormal', 'Pending'],
    states: {
      hover: {
        filter: { type: 'none' }
      },
      active: {
        filter: { type: 'none' }
      }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            name: {
              show: true,
              offsetY: 20,
              color: textSecondary,
              fontFamily: theme.typography.fontFamily
            },
            value: {
              show: true,
              offsetY: -20,
              fontWeight: 500,
              formatter: val => `${val}%`,
              color: 'var(--mui-palette-text-primary)',
              fontFamily: theme.typography.fontFamily,
              fontSize: theme.typography.h4.fontSize as string
            },
            total: {
              show: true,
              label: 'Results',
              color: primaryColor,
              fontFamily: theme.typography.fontFamily,
              fontSize: theme.typography.body1.fontSize as string,
              formatter: () => '100%'
            }
          }
        }
      }
    }
  }

  return (
    <Card>
      <CardHeader title='Test Results Summary' />
      <CardContent className='flex flex-col items-center justify-center'>
        <AppReactApexCharts type='donut' width='100%' height={345} series={series} options={options} />
      </CardContent>
    </Card>
  )
}

export default TestResultsSummary
