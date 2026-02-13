'use client'

// React Imports
import { useState, useMemo, useEffect } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import TablePagination from '@mui/material/TablePagination'
import MenuItem from '@mui/material/MenuItem'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'
import { toast } from 'react-toastify'

// Component Imports
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import PastTableFilters from './PastTableFilters'
import PageHeader from '@/components/PageHeader'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// Types
type AppointmentType = {
  id: string
  date: string // ISO string for sorting
  dateFormatted: string
  timeStart: string
  timeEnd: string
  doctorName: string
  doctorSpecialty: string
  visitType: 'In-Person' | 'Teleconsultation'
  status: 'Confirmed' | 'Rescheduled' | 'Cancelled' | 'Checked-in' | 'Completed' | 'No Show'
}

type AppointmentTypeWithAction = AppointmentType & {
  action?: string
}

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
  return itemRank.passed
}

// Mock Data (Past Appointments)
const initialData: AppointmentType[] = [
  {
    id: 'APT-0901',
    date: '2025-12-15',
    dateFormatted: '15 Dec 2025',
    timeStart: '10:00 AM',
    timeEnd: '10:30 AM',
    doctorName: 'Dr. Sarah Smith',
    doctorSpecialty: 'Cardiologist',
    visitType: 'In-Person',
    status: 'Completed'
  },
  {
    id: 'APT-0850',
    date: '2025-11-20',
    dateFormatted: '20 Nov 2025',
    timeStart: '02:00 PM',
    timeEnd: '02:30 PM',
    doctorName: 'Dr. John Doe',
    doctorSpecialty: 'Dermatologist',
    visitType: 'Teleconsultation',
    status: 'Completed'
  },
  {
    id: 'APT-0810',
    date: '2025-10-05',
    dateFormatted: '05 Oct 2025',
    timeStart: '09:00 AM',
    timeEnd: '09:45 AM',
    doctorName: 'Dr. Emily Brown',
    doctorSpecialty: 'Pediatrician',
    visitType: 'In-Person',
    status: 'Cancelled'
  },
  {
    id: 'APT-0755',
    date: '2025-09-18',
    dateFormatted: '18 Sep 2025',
    timeStart: '11:00 AM',
    timeEnd: '11:15 AM',
    doctorName: 'Dr. Michael Johnson',
    doctorSpecialty: 'General Practitioner',
    visitType: 'In-Person',
    status: 'No Show'
  },
  {
    id: 'APT-0700',
    date: '2025-08-25',
    dateFormatted: '25 Aug 2025',
    timeStart: '04:00 PM',
    timeEnd: '04:30 PM',
    doctorName: 'Dr. Sarah Smith',
    doctorSpecialty: 'Cardiologist',
    visitType: 'In-Person',
    status: 'Completed'
  }
]

const statusObj: any = {
  Confirmed: 'success',
  Rescheduled: 'info',
  Cancelled: 'error',
  'Checked-in': 'warning',
  Completed: 'secondary',
  'No Show': 'error' // Using error/red for No Show
}

const columnHelper = createColumnHelper<AppointmentTypeWithAction>()

const PastAppointmentListTable = () => {
    // State
    const [filteredData, setFilteredData] = useState<AppointmentType[]>(initialData)
    const [globalFilter, setGlobalFilter] = useState('')
    
    // Hooks
    const { lang: locale } = useParams()

    const columns = useMemo<ColumnDef<AppointmentTypeWithAction, any>[]>(
        () => [
            columnHelper.accessor('id', {
                header: 'ID',
                cell: info => <Typography color='text.primary' className='font-medium'>{info.getValue()}</Typography>
            }),
            columnHelper.accessor('date', {
                header: 'Date',
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.dateFormatted}
                    </Typography>
                )
            }),
            columnHelper.accessor('timeStart', {
                header: 'Time',
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.timeStart} - {row.original.timeEnd}
                    </Typography>
                )
            }),
            columnHelper.accessor('doctorName', {
                header: 'Doctor',
                cell: ({ row }) => (
                    <div className='flex flex-col'>
                        <Typography color='text.primary' className='font-medium'>{row.original.doctorName}</Typography>
                        <Typography variant='caption' color='text.secondary'>{row.original.doctorSpecialty}</Typography>
                    </div>
                )
            }),
            columnHelper.accessor('visitType', {
                header: 'Type',
                cell: info => (
                    <Chip 
                        label={info.getValue()} 
                        size='small' 
                        variant='tonal' 
                        color={info.getValue() === 'Teleconsultation' ? 'info' : 'primary'}
                    />
                )
            }),
            columnHelper.accessor('status', {
                header: 'Status',
                cell: info => (
                    <Chip 
                        label={info.getValue()} 
                        size='small' 
                        variant='tonal' 
                        color={statusObj[info.getValue()]} 
                        className='capitalize'
                    />
                )
            }),
            columnHelper.accessor('action', {
                header: 'Actions',
                enableSorting: false,
                cell: ({ row }) => {
                    // For past appointments, usually there are no active actions like Cancel/Reschedule
                    // We can show a 'View Details' button or just 'No Actions'
                    return (
                        <div className='flex items-center gap-2'>
                             <Typography variant='caption' color='text.disabled'>No Actions</Typography>
                        </div>
                    )
                }
            })
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [filteredData]
    )

    const table = useReactTable({
        data: filteredData,
        columns,
        filterFns: { fuzzy: fuzzyFilter },
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: fuzzyFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        initialState: {
            pagination: { pageSize: 10 },
            sorting: [{ id: 'date', desc: true }] // Default sort desc for past
        }
    })

    return (
        <>
            <PageHeader title='Past Appointments' subtitle='View your appointment history' />
            <Card>
            <CardHeader title='Past Appointments' subheader='View your appointment history' />
            <PastTableFilters setData={setFilteredData} tableData={initialData} />
            <div className='flex justify-end p-6 border-bs gap-4'>
                    <Button
                    variant='contained'
                    component={Link}
                    href={`/${locale}/appointments/book`}
                    startIcon={<i className='tabler-plus' />}
                    className='max-sm:is-full'
                >
                    Book New
                </Button>
            </div>
            
            <div className='overflow-x-auto'>
                    <table className={tableStyles.table}>
                    <thead>
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map(header => (
                                    <th key={header.id}>
                                        {header.isPlaceholder ? null : (
                                            <div
                                                className={classnames({
                                                    'flex items-center': header.column.getIsSorted(),
                                                    'cursor-pointer select-none': header.column.getCanSort()
                                                })}
                                                onClick={header.column.getToggleSortingHandler()}
                                            >
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                {{
                                                    asc: <i className='tabler-chevron-up text-xl' />,
                                                    desc: <i className='tabler-chevron-down text-xl' />
                                                }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                                            </div>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                        {table.getFilteredRowModel().rows.length === 0 ? (
                        <tbody>
                            <tr>
                                <td colSpan={columns.length} className='text-center p-12'>
                                    <div className='flex flex-col items-center justify-center gap-4'>
                                        <i className='tabler-calendar-off text-[48px] text-textSecondary opacity-50'/>
                                        <Typography variant='h6' color='text.secondary'>You have no past appointments</Typography>
                                        <Button variant='contained' component={Link} href={`/${locale}/appointments/book`}>
                                            Book Appointment
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                        ) : (
                        <tbody>
                            {table.getRowModel().rows.map(row => (
                                <tr key={row.id}>
                                    {row.getVisibleCells().map(cell => (
                                        <td key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                        )}
                    </table>
            </div>

            <TablePagination
                component={() => <TablePaginationComponent table={table} />}
                count={table.getFilteredRowModel().rows.length}
                rowsPerPage={table.getState().pagination.pageSize}
                page={table.getState().pagination.pageIndex}
                onPageChange={(_, page) => table.setPageIndex(page)}
            />
        </Card>
        </>
    )
}

export default PastAppointmentListTable
