'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'
import Rating from '@mui/material/Rating'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import InputLabel from '@mui/material/InputLabel'
import FormControl from '@mui/material/FormControl'
import Box from '@mui/material/Box'

// Component Imports
import { useBooking } from './index'

// Data
const doctors = [
  {
    id: 'dr-1',
    name: 'Dr. Sarah Smith',
    specialty: 'Cardiologist',
    image: '/images/avatars/1.png',
    rating: 4.8,
    reviews: 124,
    experience: '12 years',
    languages: ['English', 'Spanish'],
    gender: 'Female',
    nextAvailable: 'Tomorrow, 10:00 AM',
    telehealth: true
  },
  {
    id: 'dr-2',
    name: 'Dr. Michael Jones',
    specialty: 'General Practitioner',
    image: '/images/avatars/2.png',
    rating: 4.5,
    reviews: 89,
    experience: '8 years',
    languages: ['English'],
    gender: 'Male',
    nextAvailable: 'Today, 2:30 PM',
    telehealth: true
  },
  {
    id: 'dr-3',
    name: 'Dr. Emily Chen',
    specialty: 'Pediatrician',
    image: '/images/avatars/3.png',
    rating: 4.9,
    reviews: 210,
    experience: '15 years',
    languages: ['English', 'Mandarin'],
    gender: 'Female',
    nextAvailable: 'Wed, Jan 24',
    telehealth: false
  },
  {
    id: 'dr-4',
    name: 'Dr. David Wilson',
    specialty: 'Dermatologist',
    image: '/images/avatars/4.png',
    rating: 4.7,
    reviews: 156,
    experience: '10 years',
    languages: ['English', 'French'],
    gender: 'Male',
    nextAvailable: 'Thu, Jan 25',
    telehealth: true
  },
  {
    id: 'dr-5',
    name: 'Dr. Olivia Brown',
    specialty: 'Orthopedist',
    image: '/images/avatars/5.png',
    rating: 4.9,
    reviews: 95,
    experience: '20 years',
    languages: ['English', 'German'],
    gender: 'Female',
    nextAvailable: 'Fri, Jan 26',
    telehealth: false
  },
  {
    id: 'dr-6',
    name: 'Dr. James Wilson',
    specialty: 'Neurologist',
    image: '/images/avatars/6.png',
    rating: 4.9,
    reviews: 180,
    experience: '18 years',
    languages: ['English', 'French'],
    gender: 'Male',
    nextAvailable: 'Mon, Jan 29',
    telehealth: true
  },
  {
    id: 'dr-7',
    name: 'Dr. Linda Taylor',
    specialty: 'Gynecologist',
    image: '/images/avatars/7.png',
    rating: 4.8,
    reviews: 215,
    experience: '14 years',
    languages: ['English', 'Spanish'],
    gender: 'Female',
    nextAvailable: 'Tue, Jan 30',
    telehealth: false
  },
  {
    id: 'dr-8',
    name: 'Dr. Robert Anderson',
    specialty: 'Psychiatrist',
    image: '/images/avatars/8.png',
    rating: 4.7,
    reviews: 130,
    experience: '9 years',
    languages: ['English'],
    gender: 'Male',
    nextAvailable: 'Wed, Jan 31',
    telehealth: true
  }
]

const StepDoctor = ({ handleNext, handlePrev }: { handleNext: () => void; handlePrev: () => void }) => {
  // Hooks
  const { bookingData, updateBookingData } = useBooking()

  // State
  const [filterGender, setFilterGender] = useState('all')
  const [filterLanguage, setFilterLanguage] = useState('all')
  const [filterSpecialty, setFilterSpecialty] = useState('all')
  const [filterExperience, setFilterExperience] = useState('all')

  // Get unique specialties
  const specialties = Array.from(new Set(doctors.map(d => d.specialty)))

  const filteredDoctors = doctors.filter(doctor => {
    if (filterGender !== 'all' && doctor.gender.toLowerCase() !== filterGender) return false
    if (filterLanguage !== 'all' && !doctor.languages.includes(filterLanguage)) return false
    if (filterSpecialty !== 'all' && doctor.specialty !== filterSpecialty) return false
    
    // Experience logic
    if (filterExperience !== 'all') {
        const years = parseInt(doctor.experience)
        if (filterExperience === 'lt5' && years >= 5) return false
        if (filterExperience === '5to10' && (years < 5 || years > 10)) return false
        if (filterExperience === 'gt10' && years <= 10) return false
    }

    // Filter by visit type need (if telehealth requested, show only telehealth doctors)
    if (bookingData.visitType === 'telehealth' && !doctor.telehealth) return false
    return true
  })

  const handleSelectDoctor = (id: string) => {
    updateBookingData({ doctorId: id })
  }

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <div className='flex flex-col gap-2'>
          <Typography variant='h4'>Choose a Doctor</Typography>
          <Typography variant='body2' color='text.secondary'>
            Select a specialist for your {bookingData.visitType} visit.
          </Typography>
        </div>
      </Grid>

      {/* Filters */}
      <Grid size={{ xs: 12 }}>
        <div className='flex gap-4 flex-wrap'>
          <FormControl size='small' className='min-w-[150px]'>
            <InputLabel>Specialty</InputLabel>
            <Select
              label='Specialty'
              value={filterSpecialty}
              onChange={e => setFilterSpecialty(e.target.value)}
            >
              <MenuItem value='all'>All</MenuItem>
              {specialties.map(specialty => (
                <MenuItem key={specialty} value={specialty}>{specialty}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size='small' className='min-w-[150px]'>
            <InputLabel>Experience</InputLabel>
             <Select
              label='Experience'
              value={filterExperience}
              onChange={e => setFilterExperience(e.target.value)}
            >
              <MenuItem value='all'>All</MenuItem>
              <MenuItem value='lt5'>&lt; 5 Years</MenuItem>
              <MenuItem value='5to10'>5 - 10 Years</MenuItem>
              <MenuItem value='gt10'>&gt; 10 Years</MenuItem>
            </Select>
          </FormControl>

          <FormControl size='small' className='min-w-[150px]'>
            <InputLabel>Gender</InputLabel>
            <Select
              label='Gender'
              value={filterGender}
              onChange={e => setFilterGender(e.target.value)}
            >
              <MenuItem value='all'>All</MenuItem>
              <MenuItem value='male'>Male</MenuItem>
              <MenuItem value='female'>Female</MenuItem>
            </Select>
          </FormControl>

          <FormControl size='small' className='min-w-[150px]'>
            <InputLabel>Language</InputLabel>
            <Select
              label='Language'
              value={filterLanguage}
              onChange={e => setFilterLanguage(e.target.value)}
            >
              <MenuItem value='all'>All</MenuItem>
              <MenuItem value='English'>English</MenuItem>
              <MenuItem value='Spanish'>Spanish</MenuItem>
              <MenuItem value='Mandarin'>Mandarin</MenuItem>
              <MenuItem value='French'>French</MenuItem>
            </Select>
          </FormControl>
        </div>
      </Grid>

      {/* Doctor List */}
      <Grid size={{ xs: 12 }}>
        <Grid container spacing={4}>
          {filteredDoctors.map(doctor => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={doctor.id}>
              <Card 
                className={`cursor-pointer border-2 transition-all hover:shadow-lg h-full ${
                  bookingData.doctorId === doctor.id ? 'border-primary' : 'border-transparent'
                }`}
                onClick={() => handleSelectDoctor(doctor.id)}
              >
                <CardContent className='flex flex-col gap-4 p-5'>
                  <div className='flex gap-4 items-start'>
                    <Avatar src={doctor.image} alt={doctor.name} sx={{ width: 72, height: 72 }} />
                    <div className='flex flex-col gap-1'>
                      <Typography variant='h6'>{doctor.name}</Typography>
                      <Typography variant='body2' color='text.secondary'>{doctor.specialty}</Typography>
                      <div className='flex items-center gap-1'>
                        <Rating value={doctor.rating} readOnly size='small' precision={0.1} />
                        <Typography variant='caption'>({doctor.reviews})</Typography>
                      </div>
                    </div>
                  </div>

                  <div className='flex flex-wrap gap-2 text-textSecondary'>
                     <Chip 
                        label={`${doctor.experience} Exp.`} 
                        size='small' 
                        variant='tonal' 
                        color='secondary' 
                        icon={<i className='tabler-briefcase text-xs' />}
                      />
                     <Chip 
                        label={doctor.gender} 
                        size='small' 
                        variant='tonal' 
                        color='info' 
                      />
                      {doctor.telehealth && (
                        <Chip 
                          label='Telehealth' 
                          size='small' 
                          variant='tonal' 
                          color='success' 
                          icon={<i className='tabler-video text-xs' />} 
                        />
                      )}
                  </div>

                  <Box className='bg-actionHover rounded p-2 mt-auto'>
                    <Typography variant='caption' className='font-medium text-textPrimary'>Next Available:</Typography>
                    <Typography variant='body2' color='primary.main' className='font-semibold'>
                      {doctor.nextAvailable}
                    </Typography>
                  </Box>
                  
                  {bookingData.doctorId === doctor.id && (
                    <div className='flex justify-center'>
                        <Chip label='Selected' color='primary' size='small' className='w-full' />
                    </div>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Grid>

      <Grid size={{ xs: 12 }} className='flex justify-end gap-4'>
        <Button
          variant='tonal'
          color='secondary'
          onClick={handlePrev}
          startIcon={<i className='tabler-arrow-left' />}
        >
          Back
        </Button>
        <Button
          variant='contained'
          onClick={handleNext}
          disabled={!bookingData.doctorId}
          endIcon={<i className='tabler-arrow-right' />}
        >
          Select Date & Time
        </Button>
      </Grid>
    </Grid>
  )
}

export default StepDoctor
