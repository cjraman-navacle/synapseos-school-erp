'use client'

// React Imports
import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

// MUI Imports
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
import PageHeader from '@/components/PageHeader'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// Types
export type RadiologyReportType = {
  id: string
  date: string
  studyName: string
  category: 'X-Ray' | 'CT' | 'MRI' | 'USG'
  bodyPart: string
  findings: string
  doctor: string
  status: 'Normal' | 'Abnormal' | 'Pending'
}

const mockData: RadiologyReportType[] = [
  {
    id: 'rad-1',
    date: '15 Jan 2026',
    studyName: 'Chest X-Ray PA View',
    category: 'X-Ray',
    bodyPart: 'Chest',
    findings: 'No active lung parenchymal lesion seen.',
    doctor: 'Dr. Sarah Smith',
    status: 'Normal'
  },
  {
    id: 'rad-2',
    date: '10 Jan 2026',
    studyName: 'MRI Brain Plain',
    category: 'MRI',
    bodyPart: 'Brain',
    findings: 'Mild age-related cerebral atrophy.',
    doctor: 'Dr. Amit Patel',
    status: 'Normal'
  },
  {
    id: 'rad-3',
    date: '05 Jan 2026',
    studyName: 'USG Abdomen & Pelvis',
    category: 'USG',
    bodyPart: 'Abdomen',
    findings: 'Mild fatty liver grade I. No calculus.',
    doctor: 'Dr. Priya Sharma',
    status: 'Abnormal'
  },
  {
    id: 'rad-4',
    date: '20 Dec 2025',
    studyName: 'CT PNS Coronal',
    category: 'CT',
    bodyPart: 'PNS',
    findings: 'Deviated nasal septum to left.',
    doctor: 'Dr. Rajesh Kumar',
    status: 'Abnormal'
  },
  {
    id: 'rad-5',
    date: '18 Dec 2025',
    studyName: 'X-Ray Right Knee AP/Lat',
    category: 'X-Ray',
    bodyPart: 'Right Knee',
    findings: 'Early osteoarthritic changes seen.',
    doctor: 'Dr. Sarah Smith',
    status: 'Pending'
  }
]

const RadiologyList = () => {
    // States
    const [searchTerm, setSearchTerm] = useState('')
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(5)
    
    // Hooks
    const { lang: locale } = useParams()

    const filteredData = mockData.filter(row => 
        row.studyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.bodyPart.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <PageHeader title='Radiology Reports' subtitle='View your scans, images, and radiologist reports' />
            </Grid>
            {/* Stats Cards */}
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #f59e0b' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Pending Reports</Typography>
                        <Typography variant="h4" fontWeight={700} color="warning.main">1</Typography>
                        <Typography variant="caption" color="text.secondary">Review in progress</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #ef4444' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Abnormal Findings</Typography>
                        <Typography variant="h4" fontWeight={700} color="error.main">2</Typography>
                        <Typography variant="caption" color="text.secondary">Requires consult</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '10px solid #10b981' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Total Scans</Typography>
                        <Typography variant="h4" fontWeight={700} color="success.main">5</Typography>
                        <Typography variant="caption" color="text.secondary">Last 12 months</Typography>
                    </CardContent>
                </Card>
            </Grid>

            {/* Main Content */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardHeader 
                        title="Radiology Reports" 
                        subheader="Showing radiology history"
                        action={
                             <Button variant="contained" startIcon={<i className="tabler-download" />}>
                                Export
                            </Button>
                        }
                    />
                    
                    {/* Toolbar */}
                    <div className="flex flex-col md:flex-row gap-4 p-6 pt-0">
                         <TextField
                            placeholder="Search by study or body part"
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
                            label="Category"
                            size="small"
                            className="min-w-[150px]"
                            defaultValue=""
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="X-Ray">X-Ray</MenuItem>
                            <MenuItem value="CT">CT</MenuItem>
                            <MenuItem value="MRI">MRI</MenuItem>
                            <MenuItem value="USG">USG</MenuItem>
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
                                    <th>Study Name</th>
                                    <th>Category</th>
                                    <th>Body Part</th>
                                    <th>Key Findings</th>
                                    <th>Provider</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                             <tbody>
                                {filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row) => (
                                    <tr 
                                        key={row.id} 
                                        className={row.status !== 'Pending' ? 'cursor-pointer hover:bg-gray-50' : ''}
                                    >
                                        <td>
                                            <Typography variant="body2">{row.date}</Typography>
                                        </td>
                                        <td>
                                            <Typography variant="subtitle2" fontWeight={600}>{row.studyName}</Typography>
                                        </td>
                                        <td>
                                             <Chip 
                                                label={row.category} 
                                                size="small" 
                                                variant="tonal"
                                                color="info"
                                             />
                                        </td>
                                        <td>
                                            <Typography variant="body2">{row.bodyPart}</Typography>
                                        </td>
                                        <td>
                                            <Typography variant="body2" color={row.status === 'Abnormal' ? 'error.main' : 'text.secondary'}>
                                                {row.findings}
                                            </Typography>
                                        </td>
                                        <td>
                                            <Typography variant="body2">{row.doctor}</Typography>
                                        </td>
                                        <td>
                                            <div className="flex gap-1">
                                                <IconButton 
                                                    size="small" 
                                                    disabled={row.status === 'Pending'} 
                                                    title="View Report"
                                                    component={Link}
                                                    href={`/${locale}/records/radiology/${row.id}`}
                                                >
                                                    <i className="tabler-eye" />
                                                </IconButton>
                                                <div className='flex gap-1'>
                                                    {row.status === 'Abnormal' ? 
                                                        <Chip label="Abnormal" color="error" size="small" variant="tonal" /> :
                                                        row.status === 'Normal' ? 
                                                        <Chip label="Normal" color="success" size="small" variant="tonal" /> :
                                                        <Chip label="Pending" color="warning" size="small" variant="tonal" />
                                                    }
                                                </div>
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
        </Grid>
    )
}

export default RadiologyList
