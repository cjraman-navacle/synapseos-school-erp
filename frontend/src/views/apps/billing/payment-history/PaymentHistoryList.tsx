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
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'

// Component Imports
import PageHeader from '@/components/PageHeader'
import CustomAvatar from '@core/components/mui/Avatar'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// Types
export type PaymentType = {
  id: string
  date: string
  serviceType: 'Consultation' | 'Lab' | 'Radiology' | 'Pharmacy'
  referenceId: string
  amount: number
  mode: 'Credit Card' | 'Debit Card' | 'UPI' | 'Insurance' | 'Cash'
  status: 'Paid' | 'Pending' | 'Failed' | 'Refunded'
}

type OutstandingType = {
  total: number
  dueDate: string
  breakdown: {
    category: string
    amount: number
  }[]
}

const mockOutstanding: OutstandingType = {
  total: 1250.00,
  dueDate: '20 Jan 2026',
  breakdown: [
    { category: 'Lab Services', amount: 850.00 },
    { category: 'Pharmacy', amount: 400.00 }
  ]
}

const mockPayments: PaymentType[] = [
  {
    id: 'TXN-884920',
    date: '15 Jan 2026',
    serviceType: 'Consultation',
    referenceId: 'OPD-1025',
    amount: 500.00,
    mode: 'Credit Card',
    status: 'Paid'
  },
  {
    id: 'TXN-884921',
    date: '10 Jan 2026',
    serviceType: 'Radiology',
    referenceId: 'RAD-2026-X12',
    amount: 1200.00,
    mode: 'UPI',
    status: 'Paid'
  },
  {
    id: 'TXN-884855',
    date: '05 Jan 2026',
    serviceType: 'Pharmacy',
    referenceId: 'PHR-2026-004',
    amount: 350.00,
    mode: 'Cash',
    status: 'Paid'
  },
  {
    id: 'TXN-884700',
    date: '20 Dec 2025',
    serviceType: 'Lab',
    referenceId: 'LAB-2025-998',
    amount: 2200.00,
    mode: 'Insurance',
    status: 'Pending'
  },
  {
    id: 'TXN-884521',
    date: '12 Dec 2025',
    serviceType: 'Consultation',
    referenceId: 'OPD-0910',
    amount: 500.00,
    mode: 'Credit Card',
    status: 'Failed'
  }
]

const statusObj: any = {
  Paid: { color: 'success', icon: 'tabler-check' },
  Pending: { color: 'warning', icon: 'tabler-clock' },
  Failed: { color: 'error', icon: 'tabler-x' },
  Refunded: { color: 'info', icon: 'tabler-arrow-back-up' }
}

const PaymentHistoryList = () => {
    // States
    const [searchTerm, setSearchTerm] = useState('')
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    
    // Hooks
    const { lang: locale } = useParams()

    const filteredData = mockPayments.filter(row => 
        row.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.referenceId.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <PageHeader title='Payment History' subtitle='View your payments and download receipts' />
            </Grid>

            {/* Outstanding Summary Card */}
            {mockOutstanding.total > 0 && (
                <Grid size={{ xs: 12 }}>
                    <Card sx={{ borderLeft: '5px solid #ff9f43' }}>
                        <CardContent>
                            <Grid container spacing={4} alignItems="center">
                                <Grid size={{ xs: 12, md: 8 }}>
                                    <div className="flex flex-col gap-1">
                                        <Typography variant="h5" color="text.primary" fontWeight={600}>Outstanding Payments</Typography>
                                        <div className="flex items-baseline gap-2 mt-2">
                                            <Typography variant="h3" color="warning.main" fontWeight={700}>
                                                ${mockOutstanding.total.toFixed(2)}
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary">
                                                due by {mockOutstanding.dueDate}
                                            </Typography>
                                        </div>
                                        <div className="flex gap-4 mt-2">
                                            {mockOutstanding.breakdown.map((item, index) => (
                                                <Chip 
                                                    key={index}
                                                    label={`${item.category}: $${item.amount}`} 
                                                    size="small" 
                                                    variant="tonal" 
                                                    color="warning" 
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </Grid>
                                <Grid size={{ xs: 12, md: 4 }} sx={{ display: 'flex', justifyContent: { xs: 'start', md: 'end' } }}>
                                    <Button 
                                        variant="contained" 
                                        color="primary" 
                                        size="large"
                                        startIcon={<i className="tabler-credit-card" />}
                                        component={Link}
                                        href={`/${locale}/billing/make-payment`}
                                    >
                                        Pay Now
                                    </Button>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            )}

            {/* Main Content */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardHeader title="Transaction History" />
                    
                    {/* Toolbar */}
                    <div className="flex flex-col md:flex-row gap-4 p-6 pt-0 justify-between">
                         <TextField
                            placeholder="Search by Transaction or Reference ID"
                            size="small"
                            sx={{ width: { xs: '100%', md: '300px' } }}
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
                            label="Filter Status"
                            size="small"
                            sx={{ width: { xs: '100%', md: '200px' } }}
                            defaultValue=""
                        >
                            <MenuItem value="">All Status</MenuItem>
                            <MenuItem value="Paid">Paid</MenuItem>
                            <MenuItem value="Pending">Pending</MenuItem>
                            <MenuItem value="Failed">Failed</MenuItem>
                        </TextField>
                    </div>

                    <div className="overflow-x-auto">
                        <table className={tableStyles.table}>
                            <thead>
                                <tr>
                                    <th>Transaction ID</th>
                                    <th>Payment Date</th>
                                    <th>Service Type</th>
                                    <th>Reference ID</th>
                                    <th>Amount</th>
                                    <th>Payment Mode</th>
                                    <th>Status</th>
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
                                                <CustomAvatar skin='light' color='primary' size={24} sx={{ fontSize: '0.875rem' }}>
                                                    <i className={`tabler-${row.serviceType === 'Consultation' ? 'stethoscope' : row.serviceType === 'Lab' ? 'test-pipe' : row.serviceType === 'Radiology' ? 'radioactive' : 'pill'}`} />
                                                </CustomAvatar>
                                                <Typography variant="body2">{row.serviceType}</Typography>
                                            </div>
                                        </td>
                                        <td>
                                             <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{row.referenceId}</Typography>
                                        </td>
                                        <td>
                                            <Typography variant="subtitle2" fontWeight={600} sx={{ textAlign: 'right', pr: 4 }}>
                                                ${row.amount.toFixed(2)}
                                            </Typography>
                                        </td>
                                        <td>
                                            <Typography variant="body2">{row.mode}</Typography>
                                        </td>
                                        <td>
                                            <Chip 
                                                label={row.status} 
                                                size="small" 
                                                color={statusObj[row.status].color} 
                                                variant="tonal"
                                                icon={<i className={statusObj[row.status].icon} />}
                                            />
                                        </td>
                                        <td>
                                            <div className="flex gap-1">
                                                <IconButton size="small" title="View Details">
                                                    <i className="tabler-eye" />
                                                </IconButton>
                                                <IconButton size="small" title="Download Receipt" color="primary">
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
                        rowsPerPageOptions={[10, 25, 50]}
                    />
                </Card>
            </Grid>
        </Grid>
    )
}

export default PaymentHistoryList
