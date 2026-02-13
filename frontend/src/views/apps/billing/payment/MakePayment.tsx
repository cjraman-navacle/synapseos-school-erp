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
import Divider from '@mui/material/Divider'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import TextField from '@mui/material/TextField'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'

// Component Imports
import PageHeader from '@/components/PageHeader'

// Types
type LineItem = {
    id: string
    service: string
    amount: number
}

const mockInvoice = {
    patientName: 'John Doe',
    uhid: 'UHID-2026-001',
    invoiceNo: 'INV-2026-884',
    totalAmount: 1250.00,
    items: [
        { id: '1', service: 'Consultation - Dr. Sarah Smith', amount: 500.00 },
        { id: '2', service: 'Lab - Complete Blood Count (CBC)', amount: 450.00 },
        { id: '3', service: 'Pharmacy - Prescribed Meds', amount: 300.00 }
    ] as LineItem[]
}

type MakePaymentProps = {
    invoiceData?: typeof mockInvoice
    onPaymentSuccess?: () => void
    embedded?: boolean
}

const MakePayment = ({ invoiceData = mockInvoice, onPaymentSuccess, embedded = false }: MakePaymentProps) => {
    // States
    const [openRazorpay, setOpenRazorpay] = useState(false)
    const [paymentStatus, setPaymentStatus] = useState<'initial' | 'success' | 'failed'>('initial')
    const [paymentMethod, setPaymentMethod] = useState('upi')

    // Hooks
    const { lang: locale } = useParams()

    const handlePayment = () => {
        // Simulate payment processing
        setTimeout(() => {
            setOpenRazorpay(false)
            if (onPaymentSuccess) {
                onPaymentSuccess()
            } else {
                setPaymentStatus('success')
            }
        }, 2000)
    }

    const RazorpayMockModal = () => (
        <Dialog
            open={openRazorpay}
            onClose={() => setOpenRazorpay(false)}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: { borderRadius: 2, overflow: 'hidden' }
            }}
        >
            {/* Razorpay Header Mock */}
            <div className="bg-[#2b84ea] p-4 text-white flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="bg-white/20 p-1.5 rounded">
                        <i className="tabler-brand-razorpay text-xl" />
                    </div>
                    <div>
                        <Typography variant="subtitle2" color="inherit" fontWeight={700}>Razorpay Secure</Typography>
                        <Typography variant="caption" color="white" sx={{ opacity: 0.8 }}>Synapseos Hospital</Typography>
                    </div>
                </div>
                <div>
                    <Typography variant="subtitle1" color="inherit" fontWeight={700}>₹ {invoiceData.totalAmount}</Typography>
                </div>
            </div>

            <DialogContent sx={{ p: 0, bgcolor: '#f5f7f9', minHeight: '400px', display: 'flex' }}>
                {/* Sidebar Mock */}
                <div className="w-1/3 bg-white border-r p-0">
                    <div className="uppercase text-[10px] font-bold text-gray-500 p-3 bg-gray-50 border-b">Payment Options</div>
                    <div className={`p-3 border-l-4 cursor-pointer ${paymentMethod === 'upi' ? 'border-[#2b84ea] bg-blue-50 text-[#2b84ea]' : 'border-transparent hover:bg-gray-50'}`} onClick={() => setPaymentMethod('upi')}>
                        <div className="flex items-center gap-2">
                            <i className="tabler-brand-google-play text-lg" />
                            <Typography variant="body2" fontWeight={500}>UPI / QR</Typography>
                        </div>
                    </div>
                    <div className={`p-3 border-l-4 cursor-pointer ${paymentMethod === 'card' ? 'border-[#2b84ea] bg-blue-50 text-[#2b84ea]' : 'border-transparent hover:bg-gray-50'}`} onClick={() => setPaymentMethod('card')}>
                        <div className="flex items-center gap-2">
                            <i className="tabler-credit-card text-lg" />
                            <Typography variant="body2" fontWeight={500}>Card</Typography>
                        </div>
                    </div>
                    <div className={`p-3 border-l-4 cursor-pointer ${paymentMethod === 'netbanking' ? 'border-[#2b84ea] bg-blue-50 text-[#2b84ea]' : 'border-transparent hover:bg-gray-50'}`} onClick={() => setPaymentMethod('netbanking')}>
                        <div className="flex items-center gap-2">
                            <i className="tabler-building-bank text-lg" />
                            <Typography variant="body2" fontWeight={500}>Netbanking</Typography>
                        </div>
                    </div>
                </div>

                {/* Content Mock */}
                <div className="w-2/3 p-6 flex flex-col justify-between">
                    <div>
                        <Typography variant="subtitle2" sx={{ mb: 2 }}>Pay using UPI</Typography>
                        <div className="flex gap-3 mb-4">
                            <div className="border rounded px-4 py-2 cursor-pointer hover:border-blue-500 transition-colors bg-white">
                                <Typography variant="body2" fontWeight={600}>GPay</Typography>
                            </div>
                            <div className="border rounded px-4 py-2 cursor-pointer hover:border-blue-500 transition-colors bg-white">
                                <Typography variant="body2" fontWeight={600}>PhonePe</Typography>
                            </div>
                            <div className="border rounded px-4 py-2 cursor-pointer hover:border-blue-500 transition-colors bg-white">
                                <Typography variant="body2" fontWeight={600}>Paytm</Typography>
                            </div>
                        </div>
                        <Divider sx={{ my: 3 }}>OR</Divider>
                        <TextField
                            fullWidth
                            label="Enter UPI ID"
                            placeholder="username@bank"
                            size="small"
                            InputProps={{
                                endAdornment: <Button size="small" sx={{ mr: -2 }}>Verify</Button>
                            }}
                        />
                    </div>

                    <Button
                        variant="contained"
                        fullWidth
                        onClick={handlePayment}
                        sx={{ bgcolor: '#2b84ea', '&:hover': { bgcolor: '#1a73d8' } }}
                    >
                        Pay ₹ {invoiceData.totalAmount}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )

    if (paymentStatus === 'success') {
        return (
            <Grid container spacing={6} justifyContent="center">
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ textAlign: 'center', p: 6 }}>
                        <div className="mb-4 inline-flex p-4 rounded-full bg-green-50 text-green-500">
                            <i className="tabler-check text-6xl" />
                        </div>
                        <Typography variant="h4" fontWeight={600} gutterBottom>Payment Successful</Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                            Your payment of <strong>₹ {invoiceData.totalAmount}</strong> has been processed successfully.
                        </Typography>

                        <div className="bg-gray-50 rounded p-4 mb-6 text-left inline-block w-full max-w-sm">
                            <div className="flex justify-between mb-2">
                                <Typography variant="caption" color="text.secondary">Payment ID</Typography>
                                <Typography variant="subtitle2">pay_N9s8d76f5g4h</Typography>
                            </div>
                            <div className="flex justify-between">
                                <Typography variant="caption" color="text.secondary">Invoice No</Typography>
                                <Typography variant="subtitle2">{invoiceData.invoiceNo}</Typography>
                            </div>
                        </div>

                        <div className="flex justify-center gap-4">
                            <Button
                                variant="outlined"
                                startIcon={<i className="tabler-download" />}
                            >
                                Receipt
                            </Button>
                            <Button
                                variant="contained"
                                component={Link}
                                href={`/${locale}/billing/history`}
                            >
                                Back to History
                            </Button>
                        </div>
                    </Card>
                </Grid>
            </Grid>
        )
    }

    return (
        <Grid container spacing={6} justifyContent="center">
            {RazorpayMockModal()}

            {!embedded && (
                <Grid size={{ xs: 12 }}>
                    <PageHeader title='Make Payment' subtitle='Secure payment powered by Razorpay' />
                </Grid>
            )}

            <Grid size={{ xs: 12, md: 8 }}>
                {/* Payment Summary */}
                <Card sx={{ mb: 6 }}>
                    <CardHeader title="Payment Summary" />
                    <CardContent>
                        <Grid container spacing={4}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>PATIENT NAME</Typography>
                                <Typography variant="subtitle1" fontWeight={600}>{invoiceData.patientName}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>UHID</Typography>
                                <Typography variant="subtitle1" fontWeight={600}>{invoiceData.uhid}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>INVOICE NO</Typography>
                                <Typography variant="subtitle1" fontWeight={600}>{invoiceData.invoiceNo}</Typography>
                            </Grid>
                        </Grid>

                        <Divider sx={{ my: 4 }} />

                        <div className="flex justify-between items-center bg-primary-50 p-4 rounded border border-primary-100">
                            <Typography variant="h6" color="primary.main">Total Payable Amount</Typography>
                            <Typography variant="h3" color="primary.main" fontWeight={700}>₹ {invoiceData.totalAmount}</Typography>
                        </div>
                    </CardContent>
                </Card>

                {/* Outstanding Items */}
                <Card>
                    <CardHeader title="Order Details" subheader="Review items before payment" />
                    <TableContainer>
                        <Table>
                            <TableHead sx={{ bgcolor: 'action.hover' }}>
                                <TableRow>
                                    <TableCell>Service / Item</TableCell>
                                    <TableCell align="right">Amount</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {invoiceData.items.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{item.service}</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 600 }}>₹ {item.amount.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                                <TableRow>
                                    <TableCell colSpan={2} align="right">
                                        <Typography variant="subtitle2" component="span" sx={{ mr: 2 }}>Total:</Typography>
                                        <Typography variant="h6" component="span" fontWeight={700}>₹ {invoiceData.totalAmount.toFixed(2)}</Typography>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            </Grid>

            {/* Launch Checkout */}
            <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ position: 'sticky', top: 100 }}>
                    <CardContent className="text-center">
                        <div className="mb-4 text-primary">
                            <i className="tabler-shield-lock text-5xl" />
                        </div>
                        <Typography variant="h5" gutterBottom>Secure Checkout</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                            You will be redirected to Razorpay to complete your payment securely. No card details are stored on our servers.
                        </Typography>

                        <Button
                            variant="contained"
                            fullWidth
                            size="large"
                            onClick={() => setOpenRazorpay(true)}
                            sx={{ mb: 3, py: 1.5 }}
                        >
                            Pay ₹ {invoiceData.totalAmount} Securely
                        </Button>

                        <Divider sx={{ my: 2 }}>
                            <Typography variant="caption" sx={{ color: 'text.disabled' }}>TRUSTED BY</Typography>
                        </Divider>

                        <div className="flex justify-center gap-4 text-gray-400 text-xs">
                            <div className="flex items-center gap-1">
                                <i className="tabler-lock" />
                                <span>SSL Secure</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <i className="tabler-certificate" />
                                <span>PCI DSS</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
    )
}

export default MakePayment
