// MUI Imports
import Grid from '@mui/material/Grid'

// Type Imports
import type { InvoiceType } from '@/types/apps/invoiceTypes'

// Component Imports
import Congratulations from '@views/apps/ecommerce/dashboard/Congratulations'
import StatisticsCard from '@views/apps/ecommerce/dashboard/StatisticsCard'
import AppointmentsTrend from '@views/apps/ecommerce/dashboard/AppointmentsTrend'
import TestResultsSummary from '@views/apps/ecommerce/dashboard/TestResultsSummary'
import PageHeader from '@/components/PageHeader'

// Data Imports
import { getInvoiceData } from '@/app/server/actions'

const EcommerceDashboard = async () => {
  // Vars
  const invoiceData: InvoiceType[] = await getInvoiceData()

  return (
    <>
      <PageHeader title='E-Commerce Dashboard' subtitle='Welcome back! Here’s your earnings overview.' />
      <Grid container spacing={6}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Congratulations />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <StatisticsCard />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <AppointmentsTrend />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TestResultsSummary />
        </Grid>
      </Grid>
    </>
  )
}

export default EcommerceDashboard
