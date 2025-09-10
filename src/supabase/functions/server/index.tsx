import { Hono } from "npm:hono"
import { cors } from "npm:hono/cors"
import { logger } from "npm:hono/middleware"
import { createClient } from "npm:@supabase/supabase-js@2"
import * as kv from './kv_store.tsx'

const app = new Hono()

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)

// Enable CORS and logging
app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['*'],
}))
app.use('*', logger(console.log))

// Root route
app.get('/make-server-27e4d2c1/', (c) => {
  return c.json({ 
    message: 'AyurSutra API Server', 
    version: '1.0.0',
    endpoints: [
      '/auth/signup',
      '/auth/login', 
      '/patients',
      '/appointments',
      '/therapists',
      '/therapies',
      '/analytics'
    ],
    demo_accounts: {
      patient: 'patient@demo.com / password123',
      doctor: 'doctor@demo.com / password123', 
      admin: 'admin@demo.com / password123'
    }
  })
})

// Setup demo accounts
app.post('/make-server-27e4d2c1/setup-demo', async (c) => {
  try {
    const demoAccounts = [
      { email: 'patient@demo.com', password: 'password123', name: 'राज कुमार', userType: 'patient', phone: '+91 98765 43210' },
      { email: 'doctor@demo.com', password: 'password123', name: 'Dr. Ayurvedacharya', userType: 'doctor', phone: '+91 98765 43220' },
      { email: 'admin@demo.com', password: 'password123', name: 'Admin User', userType: 'admin', phone: '+91 98765 43230' }
    ]

    const results = []
    
    for (const account of demoAccounts) {
      try {
        const { data, error } = await supabase.auth.admin.createUser({
          email: account.email,
          password: account.password,
          user_metadata: { 
            name: account.name, 
            userType: account.userType,
            phone: account.phone,
            created_at: new Date().toISOString()
          },
          email_confirm: true
        })

        if (!error && data.user) {
          // Store user profile
          await kv.set(`user:${data.user.id}`, {
            id: data.user.id,
            email: account.email,
            name: account.name,
            userType: account.userType,
            phone: account.phone,
            created_at: new Date().toISOString(),
            profile_complete: true
          })

          // Initialize patient-specific data
          if (account.userType === 'patient') {
            await kv.set(`patient:${data.user.id}`, {
              user_id: data.user.id,
              dosha_primary: 'Vata',
              dosha_secondary: 'Pitta',
              medical_history: [
                {
                  condition: 'Hypertension',
                  conditionHindi: 'उच्च रक्तचाप',
                  status: 'Active',
                  medication: 'Amlodipine 5mg'
                }
              ],
              allergies: ['Shellfish', 'Penicillin'],
              emergency_contact: '+91 98765 43211',
              wellness_score: {
                overall: 78,
                stress: 65,
                sleep: 85,
                energy: 72
              }
            })
          }

          results.push({ email: account.email, status: 'created', id: data.user.id })
        } else {
          results.push({ email: account.email, status: 'error', error: error?.message })
        }
      } catch (err) {
        results.push({ email: account.email, status: 'error', error: err.message })
      }
    }

    return c.json({ 
      message: 'Demo accounts setup completed',
      results
    })
  } catch (error) {
    console.log(`Demo setup error: ${error}`)
    return c.json({ error: 'Error setting up demo accounts' }, 500)
  }
})

// Authentication Routes
app.post('/make-server-27e4d2c1/auth/signup', async (c) => {
  try {
    const { email, password, name, userType = 'patient', phone } = await c.req.json()
    
    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400)
    }

    console.log(`Creating user account for ${email} as ${userType}`)

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        name, 
        userType,
        phone: phone || null,
        created_at: new Date().toISOString()
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })

    if (error) {
      console.log(`Signup error for ${email}: ${error.message}`)
      return c.json({ error: error.message }, 400)
    }

    // Store additional user profile data
    if (data.user) {
      await kv.set(`user:${data.user.id}`, {
        id: data.user.id,
        email,
        name,
        userType,
        phone,
        created_at: new Date().toISOString(),
        profile_complete: false
      })

      // Initialize patient-specific data
      if (userType === 'patient') {
        await kv.set(`patient:${data.user.id}`, {
          user_id: data.user.id,
          dosha_primary: null,
          dosha_secondary: null,
          medical_history: [],
          allergies: [],
          emergency_contact: null,
          wellness_score: {
            overall: 50,
            stress: 50,
            sleep: 50,
            energy: 50
          }
        })
      }
    }

    return c.json({ 
      message: 'User created successfully',
      user: {
        id: data.user?.id,
        email: data.user?.email,
        userType
      }
    })
  } catch (error) {
    console.log(`Signup error: ${error}`)
    return c.json({ error: 'Internal server error during signup' }, 500)
  }
})

app.post('/make-server-27e4d2c1/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400)
    }

    console.log(`Login attempt for ${email}`)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.log(`Login error for ${email}: ${error.message}`)
      return c.json({ error: error.message }, 401)
    }

    // Get user profile
    const userProfile = await kv.get(`user:${data.user.id}`)
    
    return c.json({ 
      message: 'Login successful',
      user: {
        id: data.user.id,
        email: data.user.email,
        name: userProfile?.name || data.user.email?.split('@')[0] || 'User',
        userType: userProfile?.userType || 'patient'
      },
      access_token: data.session.access_token
    })
  } catch (error) {
    console.log(`Login error: ${error}`)
    return c.json({ error: 'Internal server error during login' }, 500)
  }
})

// Patient Routes
app.get('/make-server-27e4d2c1/patients/:id', async (c) => {
  try {
    const patientId = c.req.param('id')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const userProfile = await kv.get(`user:${patientId}`)
    const patientData = await kv.get(`patient:${patientId}`)
    
    if (!userProfile || !patientData) {
      return c.json({ error: 'Patient not found' }, 404)
    }

    return c.json({
      ...userProfile,
      ...patientData
    })
  } catch (error) {
    console.log(`Error fetching patient ${c.req.param('id')}: ${error}`)
    return c.json({ error: 'Error fetching patient data' }, 500)
  }
})

app.put('/make-server-27e4d2c1/patients/:id', async (c) => {
  try {
    const patientId = c.req.param('id')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const updateData = await c.req.json()
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    // Update user profile
    if (updateData.name || updateData.phone || updateData.email) {
      const currentProfile = await kv.get(`user:${patientId}`)
      await kv.set(`user:${patientId}`, {
        ...currentProfile,
        ...updateData,
        updated_at: new Date().toISOString()
      })
    }

    // Update patient-specific data
    const patientFields = ['dosha_primary', 'dosha_secondary', 'medical_history', 'allergies', 'emergency_contact', 'wellness_score']
    const patientUpdate = {}
    
    for (const field of patientFields) {
      if (updateData[field] !== undefined) {
        patientUpdate[field] = updateData[field]
      }
    }

    if (Object.keys(patientUpdate).length > 0) {
      const currentPatient = await kv.get(`patient:${patientId}`)
      await kv.set(`patient:${patientId}`, {
        ...currentPatient,
        ...patientUpdate,
        updated_at: new Date().toISOString()
      })
    }

    return c.json({ message: 'Patient updated successfully' })
  } catch (error) {
    console.log(`Error updating patient ${c.req.param('id')}: ${error}`)
    return c.json({ error: 'Error updating patient data' }, 500)
  }
})

// Appointments Routes
app.get('/make-server-27e4d2c1/appointments/patient/:patientId', async (c) => {
  try {
    const patientId = c.req.param('patientId')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const appointments = await kv.getByPrefix(`appointment:patient:${patientId}`)
    
    return c.json({ appointments: appointments || [] })
  } catch (error) {
    console.log(`Error fetching appointments for patient ${c.req.param('patientId')}: ${error}`)
    return c.json({ error: 'Error fetching appointments' }, 500)
  }
})

app.post('/make-server-27e4d2c1/appointments', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const appointmentData = await c.req.json()
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const appointmentId = crypto.randomUUID()
    const appointment = {
      id: appointmentId,
      patient_id: appointmentData.patient_id,
      therapy_type: appointmentData.therapy_type,
      therapist_id: appointmentData.therapist_id,
      date: appointmentData.date,
      time: appointmentData.time,
      duration: appointmentData.duration,
      status: 'scheduled',
      price: appointmentData.price,
      notes: appointmentData.notes || '',
      created_at: new Date().toISOString()
    }

    await kv.set(`appointment:${appointmentId}`, appointment)
    await kv.set(`appointment:patient:${appointmentData.patient_id}:${appointmentId}`, appointment)
    
    if (appointmentData.therapist_id) {
      await kv.set(`appointment:therapist:${appointmentData.therapist_id}:${appointmentId}`, appointment)
    }

    console.log(`Appointment ${appointmentId} created for patient ${appointmentData.patient_id}`)
    
    return c.json({ 
      message: 'Appointment created successfully',
      appointment
    })
  } catch (error) {
    console.log(`Error creating appointment: ${error}`)
    return c.json({ error: 'Error creating appointment' }, 500)
  }
})

app.put('/make-server-27e4d2c1/appointments/:id', async (c) => {
  try {
    const appointmentId = c.req.param('id')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const updateData = await c.req.json()
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const currentAppointment = await kv.get(`appointment:${appointmentId}`)
    if (!currentAppointment) {
      return c.json({ error: 'Appointment not found' }, 404)
    }

    const updatedAppointment = {
      ...currentAppointment,
      ...updateData,
      updated_at: new Date().toISOString()
    }

    await kv.set(`appointment:${appointmentId}`, updatedAppointment)
    await kv.set(`appointment:patient:${currentAppointment.patient_id}:${appointmentId}`, updatedAppointment)
    
    if (currentAppointment.therapist_id) {
      await kv.set(`appointment:therapist:${currentAppointment.therapist_id}:${appointmentId}`, updatedAppointment)
    }

    return c.json({ 
      message: 'Appointment updated successfully',
      appointment: updatedAppointment
    })
  } catch (error) {
    console.log(`Error updating appointment ${c.req.param('id')}: ${error}`)
    return c.json({ error: 'Error updating appointment' }, 500)
  }
})

// Therapies catalog
app.get('/make-server-27e4d2c1/therapies', async (c) => {
  try {
    const therapies = [
      {
        id: 'abhyanga',
        name: 'Abhyanga',
        nameHindi: 'अभ्यंग',
        description: 'Full body oil massage with warm herbal oils',
        descriptionHindi: 'गर्म हर्बल तेलों के साथ पूरे शरीर की मालिश',
        duration: 90,
        price: 2500,
        suitableDosha: ['Vata', 'Pitta'],
        benefits: ['Improves circulation', 'Reduces stress', 'Nourishes skin'],
        benefitsHindi: ['रक्त प्रवाह में सुधार', 'तनाव कम करता है', 'त्वचा को पोषण देता है'],
        category: 'Massage Therapy'
      },
      {
        id: 'shirodhara',
        name: 'Shirodhara',
        nameHindi: 'शिरोधारा',
        description: 'Continuous pouring of warm oil on forehead',
        descriptionHindi: 'माथे पर गर्म तेल की निरंतर धारा',
        duration: 60,
        price: 3500,
        suitableDosha: ['Vata', 'Pitta'],
        benefits: ['Calms mind', 'Improves sleep', 'Reduces anxiety'],
        benefitsHindi: ['मन को शांत करता है', 'नींद में सुधार', 'चिंता कम करता है'],
        category: 'Head Therapy'
      },
      {
        id: 'panchakarma',
        name: 'Panchakarma',
        nameHindi: 'पंचकर्म',
        description: 'Complete detoxification and rejuvenation program',
        descriptionHindi: 'संपूर्ण विषहरण और कायाकल्प कार्यक्रम',
        duration: 10080, // 7 days in minutes
        price: 25000,
        suitableDosha: ['All Doshas'],
        benefits: ['Deep detox', 'Rejuvenation', 'Disease prevention'],
        benefitsHindi: ['गहरा विषहरण', 'कायाकल्प', 'रोग निवारण'],
        category: 'Complete Treatment'
      }
    ]

    return c.json({ therapies })
  } catch (error) {
    console.log(`Error fetching therapies: ${error}`)
    return c.json({ error: 'Error fetching therapies data' }, 500)
  }
})

// Wellness tracking
app.post('/make-server-27e4d2c1/wellness/:patientId', async (c) => {
  try {
    const patientId = c.req.param('patientId')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const wellnessData = await c.req.json()
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const wellnessEntry = {
      patient_id: patientId,
      date: new Date().toISOString().split('T')[0],
      overall_score: wellnessData.overall || 50,
      stress_level: wellnessData.stress || 50,
      sleep_quality: wellnessData.sleep || 50,
      energy_level: wellnessData.energy || 50,
      notes: wellnessData.notes || '',
      timestamp: new Date().toISOString()
    }

    const entryId = `wellness:${patientId}:${Date.now()}`
    await kv.set(entryId, wellnessEntry)

    return c.json({ 
      message: 'Wellness data recorded successfully',
      entry: wellnessEntry
    })
  } catch (error) {
    console.log(`Error recording wellness data for patient ${c.req.param('patientId')}: ${error}`)
    return c.json({ error: 'Error recording wellness data' }, 500)
  }
})

// Get wellness history
app.get('/make-server-27e4d2c1/wellness/:patientId', async (c) => {
  try {
    const patientId = c.req.param('patientId')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const wellnessEntries = await kv.getByPrefix(`wellness:${patientId}`)
    
    return c.json({ 
      wellness_history: wellnessEntries || []
    })
  } catch (error) {
    console.log(`Error fetching wellness history for patient ${c.req.param('patientId')}: ${error}`)
    return c.json({ error: 'Error fetching wellness history' }, 500)
  }
})

// Doctor Routes
app.get('/make-server-27e4d2c1/doctors', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const doctors = await kv.getByPrefix('user:')
    const doctorProfiles = doctors.filter(doc => doc.userType === 'doctor')

    return c.json({ doctors: doctorProfiles })
  } catch (error) {
    console.log(`Error fetching doctors: ${error}`)
    return c.json({ error: 'Error fetching doctors data' }, 500)
  }
})

app.get('/make-server-27e4d2c1/doctors/:id/appointments', async (c) => {
  try {
    const doctorId = c.req.param('id')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const appointments = await kv.getByPrefix(`appointment:therapist:${doctorId}`)
    
    return c.json({ appointments: appointments || [] })
  } catch (error) {
    console.log(`Error fetching doctor appointments: ${error}`)
    return c.json({ error: 'Error fetching doctor appointments' }, 500)
  }
})

// Dosha Assessment Routes
app.post('/make-server-27e4d2c1/dosha-assessment/:patientId', async (c) => {
  try {
    const patientId = c.req.param('patientId')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const assessmentData = await c.req.json()
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    // Calculate dosha based on answers
    const doshaScores = { vata: 0, pitta: 0, kapha: 0 }
    
    assessmentData.answers.forEach((answer: any) => {
      if (answer.dosha === 'vata') doshaScores.vata += answer.weight || 1
      if (answer.dosha === 'pitta') doshaScores.pitta += answer.weight || 1
      if (answer.dosha === 'kapha') doshaScores.kapha += answer.weight || 1
    })

    const maxScore = Math.max(doshaScores.vata, doshaScores.pitta, doshaScores.kapha)
    const primaryDosha = Object.keys(doshaScores).find(key => doshaScores[key] === maxScore)
    
    // Find secondary dosha
    const remainingDoshas = Object.keys(doshaScores).filter(key => key !== primaryDosha)
    const secondaryDosha = remainingDoshas.reduce((a, b) => 
      doshaScores[a] > doshaScores[b] ? a : b
    )

    const assessment = {
      patient_id: patientId,
      primary_dosha: primaryDosha,
      secondary_dosha: secondaryDosha,
      scores: doshaScores,
      answers: assessmentData.answers,
      recommendations: getRecommendations(primaryDosha, secondaryDosha),
      completed_at: new Date().toISOString()
    }

    await kv.set(`dosha-assessment:${patientId}`, assessment)

    // Update patient profile
    const currentPatient = await kv.get(`patient:${patientId}`)
    await kv.set(`patient:${patientId}`, {
      ...currentPatient,
      dosha_primary: primaryDosha,
      dosha_secondary: secondaryDosha,
      assessment_completed: true,
      updated_at: new Date().toISOString()
    })

    return c.json({ 
      message: 'Dosha assessment completed successfully',
      assessment
    })
  } catch (error) {
    console.log(`Error processing dosha assessment: ${error}`)
    return c.json({ error: 'Error processing dosha assessment' }, 500)
  }
})

app.get('/make-server-27e4d2c1/dosha-assessment/:patientId', async (c) => {
  try {
    const patientId = c.req.param('patientId')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const assessment = await kv.get(`dosha-assessment:${patientId}`)
    
    return c.json({ assessment: assessment || null })
  } catch (error) {
    console.log(`Error fetching dosha assessment: ${error}`)
    return c.json({ error: 'Error fetching dosha assessment' }, 500)
  }
})

// Payment Routes
app.post('/make-server-27e4d2c1/payments', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const paymentData = await c.req.json()
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const paymentId = crypto.randomUUID()
    const payment = {
      id: paymentId,
      patient_id: paymentData.patient_id,
      appointment_id: paymentData.appointment_id,
      amount: paymentData.amount,
      currency: 'INR',
      payment_method: paymentData.payment_method,
      status: 'pending',
      gateway_transaction_id: null,
      created_at: new Date().toISOString()
    }

    // Simulate payment processing
    if (paymentData.demo_mode) {
      payment.status = 'completed'
      payment.gateway_transaction_id = `demo_${Date.now()}`
      
      // Update appointment status to confirmed
      if (paymentData.appointment_id) {
        const appointment = await kv.get(`appointment:${paymentData.appointment_id}`)
        if (appointment) {
          appointment.status = 'confirmed'
          appointment.payment_id = paymentId
          await kv.set(`appointment:${paymentData.appointment_id}`, appointment)
          await kv.set(`appointment:patient:${appointment.patient_id}:${paymentData.appointment_id}`, appointment)
        }
      }
    }

    await kv.set(`payment:${paymentId}`, payment)
    await kv.set(`payment:patient:${paymentData.patient_id}:${paymentId}`, payment)

    return c.json({ 
      message: 'Payment processed successfully',
      payment
    })
  } catch (error) {
    console.log(`Error processing payment: ${error}`)
    return c.json({ error: 'Error processing payment' }, 500)
  }
})

app.get('/make-server-27e4d2c1/payments/patient/:patientId', async (c) => {
  try {
    const patientId = c.req.param('patientId')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const payments = await kv.getByPrefix(`payment:patient:${patientId}`)
    
    return c.json({ payments: payments || [] })
  } catch (error) {
    console.log(`Error fetching patient payments: ${error}`)
    return c.json({ error: 'Error fetching patient payments' }, 500)
  }
})

// Analytics Routes
app.get('/make-server-27e4d2c1/analytics/dashboard', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    // Get all users, appointments, payments for analytics
    const users = await kv.getByPrefix('user:')
    const appointments = await kv.getByPrefix('appointment:')
    const payments = await kv.getByPrefix('payment:')

    const analytics = {
      total_patients: users.filter(u => u.userType === 'patient').length,
      total_doctors: users.filter(u => u.userType === 'doctor').length,
      total_appointments: appointments.filter(a => !a.id?.includes(':')).length,
      revenue_this_month: payments
        .filter(p => !p.id?.includes(':') && p.status === 'completed')
        .reduce((sum, p) => sum + (p.amount || 0), 0),
      appointments_by_status: {
        scheduled: appointments.filter(a => !a.id?.includes(':') && a.status === 'scheduled').length,
        completed: appointments.filter(a => !a.id?.includes(':') && a.status === 'completed').length,
        cancelled: appointments.filter(a => !a.id?.includes(':') && a.status === 'cancelled').length
      },
      popular_therapies: getPopularTherapies(appointments),
      wellness_trends: await getWellnessTrends()
    }

    return c.json({ analytics })
  } catch (error) {
    console.log(`Error fetching analytics: ${error}`)
    return c.json({ error: 'Error fetching analytics data' }, 500)
  }
})

// Notification Routes
app.post('/make-server-27e4d2c1/notifications', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const notificationData = await c.req.json()
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const notificationId = crypto.randomUUID()
    const notification = {
      id: notificationId,
      recipient_id: notificationData.recipient_id,
      title: notificationData.title,
      message: notificationData.message,
      type: notificationData.type || 'info',
      read: false,
      created_at: new Date().toISOString()
    }

    await kv.set(`notification:${notificationId}`, notification)
    await kv.set(`notification:user:${notificationData.recipient_id}:${notificationId}`, notification)

    return c.json({ 
      message: 'Notification sent successfully',
      notification
    })
  } catch (error) {
    console.log(`Error sending notification: ${error}`)
    return c.json({ error: 'Error sending notification' }, 500)
  }
})

app.get('/make-server-27e4d2c1/notifications/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Invalid authorization token' }, 401)
    }

    const notifications = await kv.getByPrefix(`notification:user:${userId}`)
    
    return c.json({ notifications: notifications || [] })
  } catch (error) {
    console.log(`Error fetching notifications: ${error}`)
    return c.json({ error: 'Error fetching notifications' }, 500)
  }
})

// Therapist availability
app.get('/make-server-27e4d2c1/availability/:therapistId', async (c) => {
  try {
    const therapistId = c.req.param('therapistId')
    const date = c.req.query('date')
    
    const appointments = await kv.getByPrefix(`appointment:therapist:${therapistId}`)
    const dateAppointments = appointments.filter(app => app.date === date)
    
    // Generate available slots (9 AM to 6 PM, 1-hour slots)
    const allSlots = []
    for (let hour = 9; hour <= 18; hour++) {
      allSlots.push(`${hour.toString().padStart(2, '0')}:00`)
    }
    
    const bookedSlots = dateAppointments.map(app => app.time)
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot))
    
    return c.json({ 
      date,
      available_slots: availableSlots,
      booked_slots: bookedSlots
    })
  } catch (error) {
    console.log(`Error fetching availability: ${error}`)
    return c.json({ error: 'Error fetching availability' }, 500)
  }
})

// Helper functions
function getRecommendations(primaryDosha: string, secondaryDosha: string) {
  const recommendations = {
    vata: {
      diet: ['Warm, cooked foods', 'Sweet, sour, salty tastes', 'Regular meal times'],
      lifestyle: ['Regular routine', 'Adequate rest', 'Oil massage', 'Gentle exercise'],
      therapies: ['Abhyanga', 'Shirodhara', 'Basti']
    },
    pitta: {
      diet: ['Cool, fresh foods', 'Sweet, bitter, astringent tastes', 'Avoid spicy foods'],
      lifestyle: ['Avoid excessive heat', 'Moderate exercise', 'Cool environment'],
      therapies: ['Shirodhara', 'Pitta-pacifying massage', 'Virechana']
    },
    kapha: {
      diet: ['Light, warm foods', 'Pungent, bitter, astringent tastes', 'Reduce dairy'],
      lifestyle: ['Regular exercise', 'Active lifestyle', 'Avoid daytime naps'],
      therapies: ['Udvartana', 'Steam therapy', 'Vamana']
    }
  }
  
  return {
    primary: recommendations[primaryDosha] || recommendations.vata,
    secondary: recommendations[secondaryDosha] || recommendations.vata
  }
}

function getPopularTherapies(appointments: any[]) {
  const therapyCount: Record<string, number> = {}
  
  appointments
    .filter(app => !app.id?.includes(':'))
    .forEach(app => {
      therapyCount[app.therapy_type] = (therapyCount[app.therapy_type] || 0) + 1
    })
  
  return Object.entries(therapyCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([therapy, count]) => ({ therapy, count }))
}

async function getWellnessTrends() {
  try {
    const wellnessEntries = await kv.getByPrefix('wellness:')
    
    // Group by date and calculate averages
    const dateGroups: Record<string, any[]> = {}
    
    wellnessEntries.forEach(entry => {
      if (!dateGroups[entry.date]) {
        dateGroups[entry.date] = []
      }
      dateGroups[entry.date].push(entry)
    })
    
    return Object.entries(dateGroups)
      .map(([date, entries]) => ({
        date,
        avg_overall: entries.reduce((sum, e) => sum + e.overall_score, 0) / entries.length,
        avg_stress: entries.reduce((sum, e) => sum + e.stress_level, 0) / entries.length,
        avg_sleep: entries.reduce((sum, e) => sum + e.sleep_quality, 0) / entries.length,
        avg_energy: entries.reduce((sum, e) => sum + e.energy_level, 0) / entries.length,
        count: entries.length
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30) // Last 30 days
  } catch (error) {
    console.log(`Error calculating wellness trends: ${error}`)
    return []
  }
}

// Health check
app.get('/make-server-27e4d2c1/health', (c) => {
  return c.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    server: 'AyurSutra API Server',
    version: '2.0.0'
  })
})

Deno.serve(app.fetch)