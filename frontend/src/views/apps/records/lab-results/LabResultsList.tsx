'use client'

// React Imports
import { useState } from 'react'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import TablePagination from '@mui/material/TablePagination'
import MenuItem from '@mui/material/MenuItem'

// Component Imports
import LabResultDetails from './LabResultDetails'
import PageHeader from '@/components/PageHeader'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// Types
export type LabResultType = {
  id: string
  date: string
  testName: string
  category: string
  status: 'Normal' | 'Abnormal' | 'Pending'
  findings: string
  doctor: string
  lab: string
}

const mockData: LabResultType[] = [
  {
    id: 'res-1',
    date: '12 Jan 2026',
    testName: 'Complete Blood Count (CBC)',
    category: 'Hematology',
    status: 'Abnormal',
    findings: 'Hemoglobin: 11.2 g/dL (Low)',
    doctor: 'Dr. Rajesh Kumar',
    lab: 'Apollo Lab'
  },
  {
    id: 'res-2',
    date: '08 Jan 2026',
    testName: 'Lipid Profile',
    category: 'Biochemistry',
    status: 'Abnormal',
    findings: 'LDL Cholesterol: 165 mg/dL (High)',
    doctor: 'Dr. Priya Sharma',
    lab: 'Thyrocare'
  },
  {
    id: 'res-3',
    date: '05 Jan 2026',
    testName: 'Thyroid Function Test (TFT)',
    category: 'Endocrinology',
    status: 'Normal',
    findings: 'All values within range',
    doctor: 'Dr. Amit Patel',
    lab: 'Quest Diagnostics'
  },
  {
    id: 'res-4',
    date: '28 Dec 2025',
    testName: 'HbA1c (Glycated Hemoglobin)',
    category: 'Biochemistry',
    status: 'Normal',
    findings: '5.4% - Good control',
    doctor: 'Dr. Rajesh Kumar',
    lab: 'Apollo Lab'
  },
  {
    id: 'res-5',
    date: '15 Dec 2025',
    testName: 'Vitamin D Level',
    category: 'Biochemistry',
    status: 'Pending',
    findings: 'Results awaited',
    doctor: 'Dr. Priya Sharma',
    lab: 'SRL Diagnostics'
  }
]

const LabResultsList = () => {
    // States
    const [searchTerm, setSearchTerm] = useState('')
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(5)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [selectedResult, setSelectedResult] = useState<LabResultType | null>(null)
    const { lang: locale } = useParams()

    const handleRowClick = (result: LabResultType) => {
        if (result.status !== 'Pending') {
            setSelectedResult(result)
            setDetailsOpen(true)
        }
    }

    const filteredData = mockData.filter(row => 
        row.testName.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <PageHeader title='Lab Results' subtitle='Monitor your health status' />
            </Grid>
            {/* Stats Cards */}
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #f59e0b' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Pending Results</Typography>
                        <Typography variant="h4" fontWeight={700} color="warning.main">3</Typography>
                        <Typography variant="caption" color="text.secondary">Awaiting from lab</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #ef4444' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Abnormal Flags</Typography>
                        <Typography variant="h4" fontWeight={700} color="error.main">5</Typography>
                        <Typography variant="caption" color="text.secondary">Requires attention</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #10b981' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Normal Results</Typography>
                        <Typography variant="h4" fontWeight={700} color="success.main">42</Typography>
                        <Typography variant="caption" color="text.secondary">Last 12 months</Typography>
                    </CardContent>
                </Card>
            </Grid>

            {/* Main Content */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardHeader 
                        title="Lab Results" 
                        subheader="Showing results from January 2024 – January 2026"
                        action={
                             <Button variant="contained" startIcon={<i className="tabler-download" />}>
                                Export
                            </Button>
                        }
                    />
                    
                    {/* Toolbar */}
                    <div className="flex flex-col md:flex-row gap-4 p-6 pt-0">
                         <TextField
                            placeholder="Search by test name (e.g., CBC)"
                            size="small"
                            fullWidth
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <i className="tabler-search text-gray-400" />
                                    </InputAdornment>
                                )
                            }}
                        />
                         <TextField
                            select
                            label="Date Range"
                            size="small"
                            className="min-w-[150px]"
                            defaultValue=""
                        >
                            <MenuItem value="">All Time</MenuItem>
                            <MenuItem value="last30">Last 30 Days</MenuItem>
                            <MenuItem value="last3m">Last 3 Months</MenuItem>
                        </TextField>
                        <TextField
                            select
                            label="Status"
                            size="small"
                            className="min-w-[150px]"
                            defaultValue=""
                        >
                            <MenuItem value="">All Status</MenuItem>
                            <MenuItem value="Normal">Normal</MenuItem>
                            <MenuItem value="Abnormal">Abnormal</MenuItem>
                            <MenuItem value="Pending">Pending</MenuItem>
                        </TextField>
                    </div>

                    <div className="overflow-x-auto">
                        <table className={tableStyles.table}>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Test Name</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Key Findings</th>
                                    <th>Provider / Lab</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                             <tbody>
                                {filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row) => (
                                    <tr 
                                        key={row.id} 
                                        onClick={() => handleRowClick(row)}
                                        className={row.status !== 'Pending' ? 'cursor-pointer hover:bg-gray-50' : ''}
                                    >
                                        <td>
                                            <Typography variant="body2">{row.date}</Typography>
                                        </td>
                                        <td>
                                            <Typography variant="subtitle2" fontWeight={600}>{row.testName}</Typography>
                                        </td>
                                        <td>
                                             <Chip 
                                                label={row.category} 
                                                size="small" 
                                                variant="tonal"
                                                color="primary"
                                             />
                                        </td>
                                        <td>
                                            <Chip 
                                                label={row.status} 
                                                size="small" 
                                                variant="tonal" 
                                                color={
                                                    row.status === 'Abnormal' ? 'error' : 
                                                    row.status === 'Normal' ? 'success' : 'warning'
                                                }
                                            />
                                        </td>
                                        <td>
                                            <Typography variant="body2" color={row.status === 'Abnormal' ? 'error.main' : 'text.secondary'}>
                                                {row.findings}
                                            </Typography>
                                        </td>
                                        <td>
                                            <div className="flex flex-col">
                                                <Typography variant="body2">{row.doctor}</Typography>
                                                <Typography variant="caption" color="text.secondary">{row.lab}</Typography>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                                <IconButton 
                                                    size="small" 
                                                    disabled={row.status === 'Pending'} 
                                                    title="View Report"
                                                    component={Link}
                                                    href={`/${locale}/records/lab-results/${row.id}`}
                                                >
                                                    <i className="tabler-eye" />
                                                </IconButton>
                                                <IconButton size="small" disabled={row.status === 'Pending'} title="Download">
                                                    <i className="tabler-download" />
                                                </IconButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                             </tbody>
                        </table>
                    </div>

                    <TablePagination
                        component="div"
                        count={filteredData.length}
                        page={page}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                        rowsPerPageOptions={[5, 10, 25]}
                    />
                </Card>
            </Grid>

            {/* Details Modal */}
            <LabResultDetails 
                open={detailsOpen} 
                onClose={() => setDetailsOpen(false)} 
                data={selectedResult} 
            />
        </Grid>
    )
}

export default LabResultsList
