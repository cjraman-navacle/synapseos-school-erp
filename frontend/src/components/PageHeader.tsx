'use client'

// Next Imports
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Grid from '@mui/material/Grid'

type PageHeaderProps = {
  title: string
  subtitle?: string
}

const PageHeader = ({ title, subtitle }: PageHeaderProps) => {
  const pathname = usePathname()
  
  // Basic breadcrumb generation based on path
  // You might want to pass explicit breadcrumbs as prop for more control
  // But this attempts to be automatic based on the request "standard"
  
  const generateBreadcrumbs = () => {
    // Remove locale from path
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, '')
    const pathSegments = pathWithoutLocale.split('/').filter(Boolean)
    
    // Map common segments to readable names
    const segmentNameMap: Record<string, string> = {
      dashboards: 'Dashboards',
      apps: 'Apps',
      ecommerce: 'E-Commerce',
      appointments: 'Appointments',
      book: 'Book Appointment',
      upcoming: 'Upcoming',
      past: 'Past',
      records: 'Health Records',
      'lab-results': 'Lab Results',
      radiology: 'Radiology',
      summaries: 'Summaries',
      prescriptions: 'Prescriptions',
      billing: 'Billing & Payments',
      outstanding: 'Outstanding',
      history: 'History',
      'make-payment': 'Make Payment',
      manage: 'Manage'
    }

    const breadcrumbs = pathSegments.map((segment, index) => {
      const href = `/${pathSegments.slice(0, index + 1).join('/')}`
      const isLast = index === pathSegments.length - 1
      const name = segmentNameMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')
      
      return {
        name,
        href,
        isLast
      }
    })

    return breadcrumbs
  }
  
  const breadcrumbs = generateBreadcrumbs()

  return (
    <Grid container spacing={6} className='mb-6'>
      <Grid size={{ xs: 12 }}>
        <div className='flex flex-col gap-2'>
          <Breadcrumbs aria-label='breadcrumb'>
            <Link href='/' className='hover:text-primary text-textSecondary no-underline'>
              Home
            </Link>
            {breadcrumbs.map((crumb, index) => {
              // Don't link the current page or intermediate paths that might not be pages
              // For simplicity, we link everything except last
              return crumb.isLast ? (
                <Typography key={index} color='text.primary'>
                  {crumb.name}
                </Typography>
              ) : (
                <Typography key={index} color='text.secondary'>
                     {crumb.name}
                </Typography>
              )
            })}
          </Breadcrumbs>
          <div>
            <Typography variant='h4' component='h1' className='font-bold mb-1'>
              {title}
            </Typography>
            {subtitle && (
                <Typography variant='body2' color='text.secondary'>
                    {subtitle}
                </Typography>
            )}
          </div>
        </div>
      </Grid>
    </Grid>
  )
}

export default PageHeader
