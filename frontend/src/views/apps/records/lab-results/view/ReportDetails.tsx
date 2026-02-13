'use client'

// React Imports
import { useState } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Chip from '@mui/material/Chip'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'

// Component Imports
import PageHeader from '@/components/PageHeader'

// Types
type TestResult = {
  parameter: string
  value: string
  unit: string
  range: string
  status: 'Normal' | 'High' | 'Low' | 'Critical'
  isAbnormal: boolean
}

type ReportData = {
  id: string
  testName: string
  generatedDate: string
  sampleDate: string
  doctor: string
  patientName: string
  uhid: string
  age: number
  gender: string
  results: TestResult[]
  remarks?: string
}

// Mock Data
const mockReportData: ReportData = {
  id: 'RPT-2026-001',
  testName: 'Complete Blood Count (CBC)',
  generatedDate: '12 Jan 2026',
  sampleDate: '12 Jan 2026, 09:30 AM',
  doctor: 'Dr. Rajesh Kumar',
  patientName: 'John Doe',
  uhid: 'UHID-12345678',
  age: 45,
  gender: 'Male',
  results: [
    { parameter: 'Hemoglobin', value: '11.2', unit: 'g/dL', range: '13.0 - 17.0', status: 'Low', isAbnormal: true },
    { parameter: 'RBC Count', value: '4.5', unit: 'mill/mm3', range: '4.5 - 5.5', status: 'Normal', isAbnormal: false },
    { parameter: 'WBC Count', value: '12500', unit: '/cumm', range: '4000 - 11000', status: 'High', isAbnormal: true },
    { parameter: 'Platelet Count', value: '150000', unit: '/cumm', range: '150000 - 450000', status: 'Normal', isAbnormal: false },
    { parameter: 'Hematocrit', value: '38', unit: '%', range: '40 - 50', status: 'Low', isAbnormal: true },
    { parameter: 'MCV', value: '85', unit: 'fL', range: '83 - 101', status: 'Normal', isAbnormal: false }
  ],
  remarks: 'Patient advised ensuring proper hydration and re-evaluating in 2 weeks.'
}

const ReportDetails = () => {
    // Hooks
    const { lang: locale } = useParams()
    
    // State
    const [data] = useState<ReportData>(mockReportData)

    const getStatusChip = (status: TestResult['status']) => {
        switch (status) {
            case 'Normal':
                return <Chip label="Normal" color="success" size="small" variant="tonal" icon={<i className="tabler-check" />} />
            case 'High':
                return <Chip label="High" color="error" size="small" variant="tonal" icon={<i className="tabler-arrow-up" />} />
            case 'Low':
                return <Chip label="Low" color="warning" size="small" variant="tonal" icon={<i className="tabler-arrow-down" />} />
            case 'Critical':
                return <Chip label="Critical" color="error" size="small" variant="filled" icon={<i className="tabler-alert-triangle" />} />
            default:
                return null
        }
    }

    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <PageHeader title="Report Details" subtitle="View and download your test results" />
                    <div className="flex gap-2">
                        <Button variant="outlined" startIcon={<i className="tabler-printer" />}>
                            Print
                        </Button>
                        <Button variant="contained" startIcon={<i className="tabler-download" />}>
                            Download PDF
                        </Button>
                    </div>
                </div>
            </Grid>

            {/* Patient & Report Summary */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardContent>
                        <Grid container spacing={6}>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Typography variant="h6" className="mb-4">Patient Details</Typography>
                                <div className="flex flex-col gap-2">
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">Name:</Typography>
                                        <Typography fontWeight={500}>{data.patientName}</Typography>
                                    </div>
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">UHID:</Typography>
                                        <Typography fontWeight={500}>{data.uhid}</Typography>
                                    </div>
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">Age / Gender:</Typography>
                                        <Typography fontWeight={500}>{data.age} Yrs / {data.gender}</Typography>
                                    </div>
                                </div>
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Typography variant="h6" className="mb-4">Report Info</Typography>
                                <div className="flex flex-col gap-2">
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">Report ID:</Typography>
                                        <Typography fontWeight={500}>{data.id}</Typography>
                                    </div>
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">Test Name:</Typography>
                                        <Typography fontWeight={500}>{data.testName}</Typography>
                                    </div>
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">Collected:</Typography>
                                        <Typography fontWeight={500}>{data.sampleDate}</Typography>
                                    </div>
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">Generated:</Typography>
                                        <Typography fontWeight={500}>{data.generatedDate}</Typography>
                                    </div>
                                    <div className="flex justify-between max-w-sm">
                                        <Typography color="text.secondary">Doctor:</Typography>
                                        <Typography fontWeight={500}>{data.doctor}</Typography>
                                    </div>
                                </div>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>

            {/* Test Results Table */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <div className="p-6 pb-0">
                         <Typography variant="h5">Test Results</Typography>
                    </div>
                    <TableContainer>
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Test Parameter</TableCell>
                                    <TableCell>Result</TableCell>
                                    <TableCell>Unit</TableCell>
                                    <TableCell>Reference Range</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.results.map((result, index) => (
                                    <Tooltip 
                                        key={index}
                                        title={result.isAbnormal ? `Value is outside normal range (${result.range})` : ''} 
                                        arrow 
                                        placement="top"
                                    >
                                        <TableRow 
                                            hover
                                            sx={{ 
                                                backgroundColor: result.isAbnormal ? 'var(--mui-palette-error-lightOpacity)' : 'inherit',
                                                '&:hover': { backgroundColor: result.isAbnormal ? 'var(--mui-palette-error-mainOpacity) !important' : '' }
                                            }}
                                        >
                                            <TableCell>
                                                <Typography fontWeight={500}>{result.parameter}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography fontWeight={600} color={result.isAbnormal ? 'error.main' : 'text.primary'}>
                                                    {result.value}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{result.unit}</TableCell>
                                            <TableCell>{result.range}</TableCell>
                                            <TableCell>{getStatusChip(result.status)}</TableCell>
                                        </TableRow>
                                    </Tooltip>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            </Grid>

            {/* Clinical Notes */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardContent>
                        <Typography variant="h6" className="mb-2">Clinical Notes & Remarks</Typography>
                        <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                             {data.remarks ? (
                                <Typography color="text.secondary" className="italic">
                                    "{data.remarks}"
                                </Typography>
                             ) : (
                                <Typography color="text.disabled">No remarks available.</Typography>
                             )}
                        </div>
                    </CardContent>
                </Card>
            </Grid>
            
            {/* Disclaimer */}
             <Grid size={{ xs: 12 }}>
                <Alert severity="warning" icon={<i className="tabler-info-circle" />}>
                    <strong>Disclaimer:</strong> This report is for reference only. Please consult your doctor for a proper diagnosis and treatment plan.
                </Alert>
            </Grid>

            {/* Footer Actions */}
            <Grid size={{ xs: 12 }}>
                <div className="flex justify-between items-center">
                    <Button 
                        component={Link} 
                        href={`/${locale}/records/lab-results`}
                        startIcon={<i className="tabler-arrow-left" />}
                        color="secondary"
                    >
                        Back to Lab Reports
                    </Button>
                    <Button 
                        variant="contained" 
                        component={Link} 
                        href={`/${locale}/appointments/book`}
                        startIcon={<i className="tabler-calendar-plus" />}
                    >
                        Book Follow-up Appointment
                    </Button>
                </div>
            </Grid>
        </Grid>
    )
}

export default ReportDetails
