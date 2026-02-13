// Force rebuild summaries component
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
export type VisitSummaryType = {
  id: string
  date: string
  doctorName: string
  specialization: string
  visitType: 'OPD' | 'Teleconsult'
  complaint: string
  diagnosis: string
  prescriptionId?: string
  followUp: string
}

const mockData: VisitSummaryType[] = [
  {
    id: 'OPD-1025',
    date: '15 Jan 2026',
    doctorName: 'Dr. Sarah Smith',
    specialization: 'Cardiologist',
    visitType: 'OPD',
    complaint: 'Chest pain and slight breathlessness',
    diagnosis: 'Mild Hypertension',
    prescriptionId: 'RX-2026-001',
    followUp: '15 Feb 2026'
  },
  {
    id: 'OPD-1012',
    date: '10 Jan 2026',
    doctorName: 'Dr. Amit Patel',
    specialization: 'Neurologist',
    visitType: 'Teleconsult',
    complaint: 'Severe headache on left side',
    diagnosis: 'Migraine',
    prescriptionId: 'RX-2026-002',
    followUp: 'Not advised'
  },
  {
    id: 'OPD-0988',
    date: '05 Jan 2026',
    doctorName: 'Dr. Priya Sharma',
    specialization: 'General Physician',
    visitType: 'OPD',
    complaint: 'High fever and body ache',
    diagnosis: 'Viral Fever',
    prescriptionId: 'RX-2025-089',
    followUp: 'Need basis'
  },
  {
    id: 'OPD-0955',
    date: '20 Dec 2025',
    doctorName: 'Dr. Rajesh Kumar',
    specialization: 'ENT Specialist',
    visitType: 'OPD',
    complaint: 'Runny nose AND sneezing',
    diagnosis: 'Allergic Rhinitis',
    prescriptionId: 'RX-2025-055',
    followUp: '10 Jan 2026'
  },
  {
    id: 'OPD-0910',
    date: '12 Dec 2025',
    doctorName: 'Dr. Sarah Smith',
    specialization: 'Cardiologist',
    visitType: 'OPD',
    complaint: 'Routine Checkup',
    diagnosis: 'Normal Cardiac Function',
    prescriptionId: 'RX-2025-042',
    followUp: '12 Jun 2026'
  }
]

const VisitSummariesList = () => {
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
                <PageHeader title='Visit Summaries' subtitle='Review summaries of your past doctor visits' />
            </Grid>
            {/* Stats Cards */}
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #8b5cf6' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Total Visits</Typography>
                        <Typography variant="h4" fontWeight={700} color="primary.main">{mockData.length}</Typography>
                        <Typography variant="caption" color="text.secondary">Recorded history</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #3b82f6' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Next Follow-up</Typography>
                        <Typography variant="h4" fontWeight={700} color="info.main">15 Feb</Typography>
                        <Typography variant="caption" color="text.secondary">Cardiology</Typography>
                    </CardContent>
                </Card>
            </Grid>
             <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #10b981' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                         <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Teleconsultations</Typography>
                        <Typography variant="h4" fontWeight={700} color="success.main">1</Typography>
                        <Typography variant="caption" color="text.secondary">Remote visits</Typography>
                    </CardContent>
                </Card>
            </Grid>

            {/* Main Content */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardHeader 
                        title="Visit History" 
                        subheader="Your complete medical visit log"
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
                                    <th>Visit ID</th>
                                    <th>Visit Date</th>
                                    <th>Doctor</th>
                                    <th>Type</th>
                                    <th>Chief Complaint</th>
                                    <th>Diagnosis</th>
                                    <th>Prescription</th>
                                    <th>Follow-up</th>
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
                                            <Typography variant="subtitle2" fontWeight={600} color="primary.main">{row.id}</Typography>
                                        </td>
                                        <td>
                                            <Typography variant="body2">{row.date}</Typography>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                 <Avatar src={`/images/avatars/${Math.floor(Math.random() * 8) + 1}.png`} alt={row.doctorName} sx={{ width: 30, height: 30 }} />
                                                 <div className="flex flex-col">
                                                    <Typography variant="body2" fontWeight={500}>{row.doctorName}</Typography>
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
                                             />
                                        </td>
                                        <td>
                                            <Typography 
                                                variant="body2" 
                                                sx={{ 
                                                    maxWidth: '150px', 
                                                    whiteSpace: 'nowrap', 
                                                    overflow: 'hidden', 
                                                    textOverflow: 'ellipsis' 
                                                }}
                                                title={row.complaint}
                                            >
                                                {row.complaint}
                                            </Typography>
                                        </td>
                                         <td>
                                            <Typography variant="body2" fontWeight={500}>{row.diagnosis}</Typography>
                                        </td>
                                        <td>
                                            {row.prescriptionId ? (
                                                <Button 
                                                    size="small" 
                                                    variant="text" 
                                                    startIcon={<i className="tabler-prescription" />}
                                                    // component={Link}
                                                    // href={`/${locale}/records/prescriptions/${row.prescriptionId}`}
                                                >
                                                    View
                                                </Button>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td>
                                            <Typography variant="body2" color={row.followUp === 'Not advised' ? 'text.disabled' : 'secondary.main'}>
                                                {row.followUp}
                                            </Typography>
                                        </td>
                                        <td>
                                            <div className="flex gap-1">
                                                <IconButton 
                                                    size="small" 
                                                    title="View Summary"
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

export default VisitSummariesList
