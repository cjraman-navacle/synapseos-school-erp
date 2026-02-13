'use client'

import { useState, useEffect } from 'react'

// Next Imports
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
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'

// Third-party Imports
import { useSession } from 'next-auth/react'

// Component Imports
import PageHeader from '@/components/PageHeader'
import EnquiryDetails from './enquiryDetails'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { apiClient } from '@/libs/apiClient'

// Types
export type EnquiryType = {
    id: string
    enquiryNo: string
    studentName: string
    student_dob: string
    parent_name: string
    applied_class: string
    parent_phone: string
    decisionTimeline: string
    enquirySource: string
    status: string
    createdAt: string
}

const EnquiriesList = () => {
    // States
    const [filterData, setFilterData] = useState({
        studentName: '',
        enquiryNo: '',
        student_dob: '',
        parent_phone: '',
        status: 'SUBMITTED',
        applied_class: ''
    })
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryType | null>(null)
    const [data, setData] = useState<EnquiryType[]>([])
    const [totalCount, setTotalCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [isMounted, setIsMounted] = useState(false)
    const { lang: locale } = useParams()
    const { status } = useSession()

    useEffect(() => {
        setIsMounted(true)
    }, [])

    const fetchEnquiries = async () => {
        if (status === 'loading') return
        if (status === 'unauthenticated') {
            setLoading(false)
            return
        }

        const baseUrl = process.env.NEXT_PUBLIC_CORE_API_URL || 'http://localhost:3005/synapseos-core/api/v1'
        console.log('Fetching enquiries from:', baseUrl)

        // Build dynamic filters
        const apiFilters: any[] = []

        if (filterData.studentName) {
            apiFilters.push({ field: "studentName", operator: "like", value: `%${filterData.studentName}%` })
        }
        if (filterData.enquiryNo) {
            apiFilters.push({ field: "enquiryNo", operator: "like", value: `%${filterData.enquiryNo}%` })
        }
        if (filterData.student_dob) {
            apiFilters.push({ field: "student_dob", operator: "eq", value: filterData.student_dob })
        }
        if (filterData.parent_phone) {
            apiFilters.push({ field: "parent_phone", operator: "like", value: `%${filterData.parent_phone}%` })
        }
        if (filterData.status) {
            apiFilters.push({ field: "status", operator: "eq", value: filterData.status })
        }
        if (filterData.applied_class) {
            apiFilters.push({ field: "applied_class", operator: "eq", value: filterData.applied_class })
        }

        // Default filter if empty
        if (apiFilters.length === 0) {
            apiFilters.push({ field: "status", operator: "eq", value: "SUBMITTED" })
        }

        setLoading(true)
        try {
            const requestBody = {
                select: [
                    "id", "enquiryNo", "studentName", "student_dob",
                    "parent_name", "applied_class", "parent_phone",
                    "decisionTimeline", "enquirySource", "status", "createdAt"
                ],
                filters: apiFilters,
                sort: [{ field: "createdAt", order: "DESC" }],
                limit: rowsPerPage,
                offset: page * rowsPerPage
            }

            console.log('Enquiries Request Body:', JSON.stringify(requestBody, null, 2))

            const response = await apiClient('/enquiries/search', {
                method: 'POST',
                service: 'core',
                body: JSON.stringify(requestBody)
            })

            const result = await response.json()
            console.log('Enquiries API Response Status:', response.status)
            console.log('Enquiries API Response Data:', result)

            if (response.ok) {
                // Handle different response structures
                let enquiriesArray = []
                let total = 0

                // Case 1: result is the array (direct return)
                if (Array.isArray(result)) {
                    enquiriesArray = result
                }
                // Case 2: nested items/data wrapper { data: { data: [...] } } or { data: { items: [...] } }
                else if (result.data) {
                    const d = result.data
                    if (Array.isArray(d)) enquiriesArray = d
                    else if (Array.isArray(d.items)) {
                        enquiriesArray = d.items
                        total = d.total
                    }
                    else if (Array.isArray(d.data)) enquiriesArray = d.data
                    else if (Array.isArray(d.applications)) enquiriesArray = d.applications
                    else if (Array.isArray(d.enquiries)) enquiriesArray = d.enquiries
                }
                // Case 3: top-level items or applications
                else if (Array.isArray(result.items)) {
                    enquiriesArray = result.items
                    total = result.total
                }
                else if (Array.isArray(result.applications)) enquiriesArray = result.applications
                else if (Array.isArray(result.enquiries)) enquiriesArray = result.enquiries

                // Update total count from various possible locations
                const finalTotal = total || result.meta?.total || result.total || result.data?.total || enquiriesArray.length || 0

                console.log(`Enquiries parsed: ${enquiriesArray.length} items found. Total: ${finalTotal}`)
                setData(enquiriesArray)
                setTotalCount(finalTotal)
            } else {
                console.error('Enquiries API Error:', result.message || response.statusText)
                setData([])
                setTotalCount(0)
            }
        } catch (error) {
            console.error('Failed to fetch enquiries:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchEnquiries()
    }, [page, rowsPerPage, filterData, status])

    const handleRowClick = (enquiry: EnquiryType) => {
        setSelectedEnquiry(enquiry)
        setDetailsOpen(true)
    }

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    if (!isMounted) return null

    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <PageHeader title='Admission Enquiries' subtitle='Manage and track all student enquiries' />
            </Grid>

            {/* Stats Cards */}
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #10b981' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Total Enquiries</Typography>
                        <Typography variant="h4" fontWeight={700} color="success.main">{totalCount}</Typography>
                        <Typography variant="caption" color="text.secondary">All time registrations</Typography>
                    </CardContent>
                </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #3b82f6' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Submitted</Typography>
                        <Typography variant="h4" fontWeight={700} color="primary.main">
                            {Array.isArray(data) ? data.filter(e => e.status === 'SUBMITTED').length : 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Awaiting initial review</Typography>
                    </CardContent>
                </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderLeft: '5px solid #f59e0b' }}>
                    <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight={600} lineHeight={1}>Follow-ups Today</Typography>
                        <Typography variant="h4" fontWeight={700} color="warning.main">0</Typography>
                        <Typography variant="caption" color="text.secondary">Scheduled for today</Typography>
                    </CardContent>
                </Card>
            </Grid>

            {/* Main Content */}
            <Grid size={{ xs: 12 }}>
                <Card>
                    <CardHeader
                        title="Enquiry List"
                        subheader="Manage student enquiries and track admission status"
                        action={
                            <Button variant="contained" startIcon={<i className="tabler-plus" />}>
                                Add Enquiry
                            </Button>
                        }
                    />

                    {/* Toolbar / Filters */}
                    <CardContent sx={{ pb: 4 }}>
                        <Grid container spacing={4}>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                <TextField
                                    fullWidth
                                    label="Student Name"
                                    placeholder="Search student name"
                                    size="small"
                                    value={filterData.studentName}
                                    onChange={(e) => setFilterData({ ...filterData, studentName: e.target.value })}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                <TextField
                                    fullWidth
                                    label="Enquiry #"
                                    placeholder="Search enquiry #"
                                    size="small"
                                    value={filterData.enquiryNo}
                                    onChange={(e) => setFilterData({ ...filterData, enquiryNo: e.target.value })}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Date of Birth"
                                    size="small"
                                    value={filterData.student_dob}
                                    onChange={(e) => setFilterData({ ...filterData, student_dob: e.target.value })}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                <TextField
                                    fullWidth
                                    label="Contact No"
                                    placeholder="Search by phone"
                                    size="small"
                                    value={filterData.parent_phone}
                                    onChange={(e) => setFilterData({ ...filterData, parent_phone: e.target.value })}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Applied Class"
                                    size="small"
                                    value={filterData.applied_class}
                                    onChange={(e) => setFilterData({ ...filterData, applied_class: e.target.value })}
                                >
                                    <MenuItem value="">All Classes</MenuItem>
                                    <MenuItem value="KINDERGARTEN">Kindergarten</MenuItem>
                                    <MenuItem value="PRIMARY">Primary</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Status"
                                    size="small"
                                    value={filterData.status}
                                    onChange={(e) => setFilterData({ ...filterData, status: e.target.value })}
                                >
                                    <MenuItem value="">All Status</MenuItem>
                                    <MenuItem value="SUBMITTED">Submitted</MenuItem>
                                    <MenuItem value="FOLLOWUP">Follow Up</MenuItem>
                                    <MenuItem value="ENROLLED">Enrolled</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ display: 'flex', alignItems: 'flex-end' }}>
                                <Button
                                    variant="tonal"
                                    color="secondary"
                                    onClick={() => setFilterData({
                                        studentName: '',
                                        enquiryNo: '',
                                        student_dob: '',
                                        parent_phone: '',
                                        status: 'SUBMITTED',
                                        applied_class: ''
                                    })}
                                    fullWidth
                                >
                                    Reset Filters
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>

                    <div className="overflow-x-auto min-h-[300px] relative">
                        {loading && (
                            <Box sx={{
                                position: 'absolute',
                                inset: 0,
                                zIndex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'rgba(255, 255, 255, 0.7)'
                            }}>
                                <CircularProgress />
                            </Box>
                        )}
                        <table className={tableStyles.table}>
                            <thead>
                                <tr>
                                    <th>Enquiry #</th>
                                    <th>Student Info</th>
                                    <th>Parent Info</th>
                                    <th>Applied Class</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Array.isArray(data) && data.length > 0 ? data.map((row) => (
                                    <tr
                                        key={row.id}
                                        onClick={() => handleRowClick(row)}
                                        className="cursor-pointer hover:bg-gray-50"
                                    >
                                        <td>
                                            <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 600 }}>
                                                {row.enquiryNo?.toUpperCase() || 'N/A'}
                                            </Typography>
                                        </td>
                                        <td>
                                            <div className="flex flex-col">
                                                <Typography variant="subtitle2" fontWeight={600}>{row.studentName}</Typography>
                                                <Typography variant="caption">{formatDate(row.student_dob)}</Typography>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex flex-col">
                                                <Typography variant="body2">{row.parent_name}</Typography>
                                                <Typography variant="caption" color="text.secondary">{row.parent_phone}</Typography>
                                            </div>
                                        </td>
                                        <td>
                                            <Chip
                                                label={row.applied_class?.replace('_UUID', '').replace(/-/g, ' ') || 'N/A'}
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
                                                    row.status === 'SUBMITTED' ? 'info' :
                                                        row.status === 'ENROLLED' ? 'success' : 'warning'
                                                }
                                            />
                                        </td>
                                        <td>
                                            <Typography variant="body2">{formatDate(row.createdAt)}</Typography>
                                        </td>
                                        <td>
                                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                                <IconButton
                                                    size="small"
                                                    title="View Details"
                                                >
                                                    <i className="tabler-eye" />
                                                </IconButton>
                                                <IconButton size="small" title="Edit">
                                                    <i className="tabler-edit" />
                                                </IconButton>
                                            </div>
                                        </td>
                                    </tr>
                                )) : !loading && (
                                    <tr>
                                        <td colSpan={7} className="text-center p-10">
                                            <Typography color="text.secondary">No enquiries found matching your criteria.</Typography>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePagination
                        component="div"
                        count={totalCount}
                        page={page}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                        rowsPerPageOptions={[5, 10, 25]}
                    />
                </Card>
            </Grid>

            {/* Details Modal */}
            <EnquiryDetails
                open={detailsOpen}
                onClose={() => setDetailsOpen(false)}
                data={selectedEnquiry}
            />
        </Grid>
    )
}

export default EnquiriesList
