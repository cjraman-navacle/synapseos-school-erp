'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Card from '@mui/material/Card'
import Divider from '@mui/material/Divider'

type EnquiryDetailsProps = {
    open: boolean
    onClose: () => void
    data: any
}

const EnquiryDetails = ({ open, onClose, data }: EnquiryDetailsProps) => {
    if (!data) return null

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    const InfoItem = ({ label, value, icon }: { label: string, value: string, icon: string }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 38,
                height: 38,
                borderRadius: 1,
                bgcolor: 'primary.lighter',
                color: 'primary.main'
            }}>
                <i className={`${icon} text-xl`} />
            </Box>
            <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    {label}
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                    {value || 'N/A'}
                </Typography>
            </Box>
        </Box>
    )

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth='md'
            fullWidth
            scroll='body'
        >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', p: 6 }}>
                <Box>
                    <Typography variant="h4" className="mb-2">Enquiry Details</Typography>
                    <Box sx={{ display: 'flex', gap: 4, color: 'text.secondary', fontSize: '0.875rem' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <i className="tabler-hash text-lg" />
                            {data.enquiryNo}
                        </Box>
                        <Chip
                            label={data.status}
                            color="primary"
                            size="small"
                            variant="tonal"
                            sx={{ fontWeight: 600 }}
                        />
                    </Box>
                </Box>
                <IconButton onClick={onClose} sx={{ top: -10, right: -10, position: 'relative' }}>
                    <i className='tabler-x' />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 6, pt: 0 }}>
                <Card variant="outlined" sx={{ p: 6, mb: 6, bgcolor: 'grey.50' }}>
                    <Grid container spacing={6}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography variant="h6" className="mb-4" color="primary">Student Information</Typography>
                            <InfoItem label="Full Name" value={data.studentName} icon="tabler-user" />
                            <InfoItem label="Date of Birth" value={formatDate(data.student_dob)} icon="tabler-calendar-event" />
                            <InfoItem label="Applied Class" value={data.applied_class.replace('_UUID', '')} icon="tabler-school" />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography variant="h6" className="mb-4" color="primary">Parent Information</Typography>
                            <InfoItem label="Guardian Name" value={data.parent_name} icon="tabler-users" />
                            <InfoItem label="Contact Number" value={data.parent_phone} icon="tabler-phone" />
                            <InfoItem label="Lead Source" value={data.enquirySource.replace('_UUID', '')} icon="tabler-world" />
                        </Grid>
                    </Grid>
                </Card>

                <Box className="mb-6">
                    <Typography variant="h6" className="mb-4">Admission Insights</Typography>
                    <Grid container spacing={4}>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <Box sx={{ p: 4, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" color="text.secondary">Interested Class</Typography>
                                <Typography variant="body1" fontWeight={600}>{data.applied_class.replace('_UUID', '')}</Typography>
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <Box sx={{ p: 4, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" color="text.secondary">Timeline</Typography>
                                <Typography variant="body1" fontWeight={600}>{data.decisionTimeline.replace('_UUID', '').replace(/_/g, ' ')}</Typography>
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <Box sx={{ p: 4, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" color="text.secondary">Submission Date</Typography>
                                <Typography variant="body1" fontWeight={600}>{formatDate(data.createdAt)}</Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>

                <Divider className="mb-6" />

                <Box>
                    <Typography variant="h6" className="mb-3 flex items-center gap-2">
                        <i className="tabler-history" />
                        Enquiry Timeline
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        The enquiry was received on {formatDate(data.createdAt)} via {data.enquirySource.toLowerCase().replace('_uuid', '')}.
                        Initial status set to <strong>{data.status}</strong>.
                    </Typography>
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 6, pt: 0, justifyContent: 'flex-end', gap: 2 }}>
                <Button variant="outlined" onClick={onClose}>
                    Close
                </Button>
                <Button variant="contained" startIcon={<i className="tabler-edit" />}>
                    Take Action
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default EnquiryDetails
