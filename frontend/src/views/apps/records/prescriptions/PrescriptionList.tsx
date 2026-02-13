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
import Avatar from '@mui/material/Avatar'

// Component Imports
import PageHeader from '@/components/PageHeader'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// Types
export type PrescriptionType = {
  id: string
  date: string
  doctorName: string
  specialization: string
  visitType: 'OPD' | 'Teleconsult'
  diagnosis: string
  medsCount: number
}

const mockData: PrescriptionType[] = [
  {
    id: 'RX-2026-001',
    date: '15 Jan 2026',
    doctorName: 'Dr. Sarah Smith',
    specialization: 'Cardiologist',
    visitType: 'OPD',
    diagnosis: 'Mild Hypertension, routine follow-up check.',
    medsCount: 3
  },
  {
    id: 'RX-2026-002',
    date: '10 Jan 2026',
    doctorName: 'Dr. Amit Patel',
    specialization: 'Neurologist',
    visitType: 'Teleconsult',
    diagnosis: 'Migraine headaches with aura.',
    medsCount: 2
  },
  {
    id: 'RX-2025-089',
    date: '05 Jan 2026',
    doctorName: 'Dr. Priya Sharma',
    specialization: 'General Physician',
    visitType: 'OPD',
    diagnosis: 'Viral fever and dehydration.',
    medsCount: 5
  },
  {
    id: 'RX-2025-055',
    date: '20 Dec 2025',
    doctorName: 'Dr. Rajesh Kumar',
    specialization: 'ENT Specialist',
    visitType: 'OPD',
    diagnosis: 'Allergic Rhinitis.',
    medsCount: 2
  },
  {
    id: 'RX-2025-042',
    date: '12 Dec 2025',
    doctorName: 'Dr. Sarah Smith',
    specialization: 'Cardiologist',
    visitType: 'OPD',
    diagnosis: 'Regular cardiac assessment.',
    medsCount: 4
  }
]

const PrescriptionList = () => {
    // States
    const [searchTerm, setSearchTerm] = useState('')
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(5)
    
    // Hooks
    const { lang: locale } = useParams()

    const filteredData = mockData.filter(row => 
        row.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.id.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <PageHeader title='Prescriptions' subtitle='View and download your previous doctor prescriptions' />
            </Grid>
            {/* Stats Cards */}
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #10b981' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Total Prescriptions</Typography>
                        <Typography variant="h4" fontWeight={700} color="success.main">{mockData.length}</Typography>
                        <Typography variant="caption" color="text.secondary">All time records</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #3b82f6' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Last Visit</Typography>
                        <Typography variant="h4" fontWeight={700} color="primary.main">15 Jan</Typography>
                        <Typography variant="caption" color="text.secondary">Dr. Sarah Smith</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #8b5cf6' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Active Meds</Typography>
                        <Typography variant="h4" fontWeight={700} color="secondary.main">3</Typography>
                        <Typography variant="caption" color="text.secondary">Prescribed recently</Typography>
                    </CardContent>
                </Card>
            </Grid>

            {/* Main Content */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardHeader 
                        title="Prescription History" 
                        subheader="Your complete medication history"
                        action={
                             <Button variant="contained" startIcon={<i className="tabler-file-download" />}>
                                Export All
                            </Button>
                        }
                    />
                    
                    {/* Toolbar */}
                    <div className="flex flex-col md:flex-row gap-4 p-6 pt-0">
                         <TextField
                            placeholder="Search by ID, doctor, or diagnosis"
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
                            label="Visit Type"
                            size="small"
                            className="min-w-[150px]"
                            defaultValue=""
                        >
                            <MenuItem value="">All Types</MenuItem>
                            <MenuItem value="OPD">OPD</MenuItem>
                            <MenuItem value="Teleconsult">Teleconsult</MenuItem>
                        </TextField>
                    </div>

                    <div className="overflow-x-auto">
                        <table className={tableStyles.table}>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Prescription ID</th>
                                    <th>Doctor</th>
                                    <th>Visit Type</th>
                                    <th>Diagnosis / Reason</th>
                                    <th>Medicines</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                             <tbody>
                                {filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row) => (
                                    <tr 
                                        key={row.id} 
                                        className='hover:bg-gray-50'
                                    >
                                        <td>
                                            <Typography variant="body2">{row.date}</Typography>
                                        </td>
                                        <td>
                                            <Typography variant="subtitle2" fontWeight={600} color="primary.main">{row.id}</Typography>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                 <Avatar src={`/images/avatars/${Math.floor(Math.random() * 8) + 1}.png`} alt={row.doctorName} sx={{ width: 34, height: 34 }} />
                                                 <div className="flex flex-col">
                                                    <Typography variant="subtitle2" fontWeight={500}>{row.doctorName}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{row.specialization}</Typography>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                             <Chip 
                                                label={row.visitType} 
                                                size="small" 
                                                variant="tonal"
                                                color={row.visitType === 'OPD' ? 'info' : 'secondary'}
                                                icon={row.visitType === 'Teleconsult' ? <i className="tabler-video" /> : <i className="tabler-building-hospital" />}
                                             />
                                        </td>
                                        <td>
                                            <Typography 
                                                variant="body2" 
                                                sx={{ 
                                                    maxWidth: '250px', 
                                                    whiteSpace: 'nowrap', 
                                                    overflow: 'hidden', 
                                                    textOverflow: 'ellipsis' 
                                                }}
                                                title={row.diagnosis}
                                            >
                                                {row.diagnosis}
                                            </Typography>
                                        </td>
                                        <td>
                                            <Chip label={row.medsCount} size="small" color="primary" variant="filled" className="h-6 w-6" />
                                        </td>
                                        <td>
                                            <div className="flex gap-1">
                                                <IconButton 
                                                    size="small" 
                                                    title="View Prescription"
                                                    // component={Link}
                                                    // href={`/${locale}/records/prescriptions/${row.id}`}
                                                >
                                                    <i className="tabler-eye" />
                                                </IconButton>
                                                <IconButton size="small" title="Download PDF" color="primary">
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
        </Grid>
    )
}

export default PrescriptionList
