// Switchable API base: Node server by default; fallback to Supabase Functions if needed
import { projectId, publicAnonKey } from './supabase/info';

const NODE_API_BASE = `http://localhost:4000`;
const SUPABASE_API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-27e4d2c1`;
const API_BASE = NODE_API_BASE;

export interface User {
  id: string;
  email: string;
  userType: 'patient' | 'doctor' | 'admin';
  name: string;
  phone?: string;
  access_token: string;
}

export interface Patient {
  id: string;
  user_id: string;
  dosha_primary?: string;
  dosha_secondary?: string;
  medical_history: Array<{
    condition: string;
    conditionHindi: string;
    status: string;
    medication: string;
  }>;
  allergies: string[];
  emergency_contact?: string;
  wellness_score: {
    overall: number;
    stress: number;
    sleep: number;
    energy: number;
  };
}

export interface Appointment {
  id: string;
  patient_id: string;
  therapy_type: string;
  therapist_id?: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  price: number;
  notes?: string;
  created_at: string;
}

export interface Therapy {
  id: string;
  name: string;
  nameHindi: string;
  description: string;
  descriptionHindi: string;
  duration: number;
  price: number;
  suitableDosha: string[];
  benefits: string[];
  benefitsHindi: string[];
  category: string;
}

export interface WellnessEntry {
  patient_id: string;
  date: string;
  overall_score: number;
  stress_level: number;
  sleep_quality: number;
  energy_level: number;
  notes?: string;
  timestamp: string;
}

export interface Doctor {
  id: string;
  email: string;
  name: string;
  userType: 'doctor';
  phone?: string;
  specialization?: string;
  experience?: number;
  languages?: string[];
  availability?: string[];
}

export interface DoshaAssessment {
  patient_id: string;
  primary_dosha: string;
  secondary_dosha: string;
  scores: {
    vata: number;
    pitta: number;
    kapha: number;
  };
  answers: Array<{
    question: string;
    answer: string;
    dosha: string;
    weight?: number;
  }>;
  recommendations: {
    primary: {
      diet: string[];
      lifestyle: string[];
      therapies: string[];
    };
    secondary: {
      diet: string[];
      lifestyle: string[];
      therapies: string[];
    };
  };
  completed_at: string;
}

export interface Payment {
  id: string;
  patient_id: string;
  appointment_id?: string;
  amount: number;
  currency: string;
  payment_method: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  gateway_transaction_id?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}

export interface Analytics {
  total_patients: number;
  total_doctors: number;
  total_appointments: number;
  revenue_this_month: number;
  appointments_by_status: {
    scheduled: number;
    completed: number;
    cancelled: number;
  };
  popular_therapies: Array<{
    therapy: string;
    count: number;
  }>;
  wellness_trends: Array<{
    date: string;
    avg_overall: number;
    avg_stress: number;
    avg_sleep: number;
    avg_energy: number;
    count: number;
  }>;
}

class ApiService {
  private getAuthHeaders(accessToken?: string) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken || publicAnonKey}`
    };
  }

  private async handleResponse(response: Response) {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  // Authentication
  async signup(userData: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    userType: 'patient' | 'doctor' | 'admin';
  }) {
    const response = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async login(email: string, password: string) {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ email, password })
    });
    return this.handleResponse(response);
  }

  // Patient data
  async getPatient(patientId: string, accessToken: string): Promise<Patient> {
    const response = await fetch(`${API_BASE}/patients/${patientId}`, {
      headers: this.getAuthHeaders(accessToken)
    });
    return this.handleResponse(response);
  }

  async updatePatient(patientId: string, updateData: Partial<Patient>, accessToken: string) {
    const response = await fetch(`${API_BASE}/patients/${patientId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(accessToken),
      body: JSON.stringify(updateData)
    });
    return this.handleResponse(response);
  }

  // Appointments
  async getPatientAppointments(patientId: string, accessToken: string): Promise<Appointment[]> {
    const response = await fetch(`${API_BASE}/appointments/patient/${patientId}`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.appointments || [];
  }

  async createAppointment(appointmentData: Omit<Appointment, 'id' | 'created_at' | 'status'>, accessToken: string): Promise<Appointment> {
    const response = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: this.getAuthHeaders(accessToken),
      body: JSON.stringify(appointmentData)
    });
    const data = await this.handleResponse(response);
    return data.appointment;
  }

  async updateAppointment(appointmentId: string, updateData: Partial<Appointment>, accessToken: string) {
    const response = await fetch(`${API_BASE}/appointments/${appointmentId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(accessToken),
      body: JSON.stringify(updateData)
    });
    return this.handleResponse(response);
  }

  // Therapies
  async getTherapies(): Promise<Therapy[]> {
    const response = await fetch(`${API_BASE}/therapies`, {
      headers: this.getAuthHeaders()
    });
    const data = await this.handleResponse(response);
    return data.therapies || [];
  }

  // Wellness tracking
  async recordWellness(patientId: string, wellnessData: Omit<WellnessEntry, 'patient_id' | 'date' | 'timestamp'>, accessToken: string) {
    const response = await fetch(`${API_BASE}/wellness/${patientId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(accessToken),
      body: JSON.stringify(wellnessData)
    });
    return this.handleResponse(response);
  }

  async getWellnessHistory(patientId: string, accessToken: string): Promise<WellnessEntry[]> {
    const response = await fetch(`${API_BASE}/wellness/${patientId}`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.wellness_history || [];
  }

  // Doctors
  async getDoctors(accessToken: string): Promise<Doctor[]> {
    const response = await fetch(`${API_BASE}/doctors`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.doctors || [];
  }

  async getDoctorAppointments(doctorId: string, accessToken: string): Promise<Appointment[]> {
    const response = await fetch(`${API_BASE}/doctors/${doctorId}/appointments`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.appointments || [];
  }

  // Dosha Assessment
  async submitDoshaAssessment(patientId: string, assessmentData: {
    answers: Array<{
      question: string;
      answer: string;
      dosha: string;
      weight?: number;
    }>;
  }, accessToken: string): Promise<DoshaAssessment> {
    const response = await fetch(`${API_BASE}/dosha-assessment/${patientId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(accessToken),
      body: JSON.stringify(assessmentData)
    });
    const data = await this.handleResponse(response);
    return data.assessment;
  }

  async getDoshaAssessment(patientId: string, accessToken: string): Promise<DoshaAssessment | null> {
    const response = await fetch(`${API_BASE}/dosha-assessment/${patientId}`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.assessment;
  }

  // Payments
  async processPayment(paymentData: {
    patient_id: string;
    appointment_id?: string;
    amount: number;
    payment_method: string;
    demo_mode?: boolean;
  }, accessToken: string): Promise<Payment> {
    const response = await fetch(`${API_BASE}/payments`, {
      method: 'POST',
      headers: this.getAuthHeaders(accessToken),
      body: JSON.stringify(paymentData)
    });
    const data = await this.handleResponse(response);
    return data.payment;
  }

  async getPatientPayments(patientId: string, accessToken: string): Promise<Payment[]> {
    const response = await fetch(`${API_BASE}/payments/patient/${patientId}`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.payments || [];
  }

  // Analytics
  async getAnalytics(accessToken: string): Promise<Analytics> {
    const response = await fetch(`${API_BASE}/analytics/dashboard`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.analytics;
  }

  // Notifications
  async sendNotification(notificationData: {
    recipient_id: string;
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
  }, accessToken: string): Promise<Notification> {
    const response = await fetch(`${API_BASE}/notifications`, {
      method: 'POST',
      headers: this.getAuthHeaders(accessToken),
      body: JSON.stringify(notificationData)
    });
    const data = await this.handleResponse(response);
    return data.notification;
  }

  async getNotifications(userId: string, accessToken: string): Promise<Notification[]> {
    const response = await fetch(`${API_BASE}/notifications/${userId}`, {
      headers: this.getAuthHeaders(accessToken)
    });
    const data = await this.handleResponse(response);
    return data.notifications || [];
  }

  // Therapist availability
  async getTherapistAvailability(therapistId: string, date: string): Promise<{
    date: string;
    available_slots: string[];
    booked_slots: string[];
  }> {
    const response = await fetch(`${API_BASE}/availability/${therapistId}?date=${date}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Health check
  async healthCheck() {
    const response = await fetch(`${API_BASE}/health`);
    return this.handleResponse(response);
  }

  // Demo setup
  async setupDemo() {
    const response = await fetch(`${API_BASE}/setup-demo`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
}

export const apiService = new ApiService();