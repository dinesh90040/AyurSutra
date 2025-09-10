import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Calendar } from "./ui/calendar";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import PaymentSystem from "./PaymentSystem";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  MapPin, 
  Star,
  Phone,
  MessageCircle,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  DollarSign,
  RefreshCw
} from "lucide-react";
import { apiService, type User as UserType, type Appointment, type Therapy, type Doctor, type Payment } from '../utils/apiService';

interface TherapySchedulingProps {
  user: UserType;
}

const TherapyScheduling: React.FC<TherapySchedulingProps> = ({ user }) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTherapy, setSelectedTherapy] = useState<Therapy | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [notes, setNotes] = useState('');
  const [currentStep, setCurrentStep] = useState<'therapy' | 'schedule' | 'payment' | 'confirmation'>('therapy');
  const [therapies, setTherapies] = useState<Therapy[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    fetchTherapies();
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchAvailability();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchTherapies = async () => {
    try {
      const data = await apiService.getTherapies();
      setTherapies(data);
    } catch (err) {
      console.error('Error fetching therapies:', err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const data = await apiService.getDoctors(user.access_token);
      setDoctors(data);
    } catch (err) {
      console.error('Error fetching doctors:', err);
    }
  };

  const fetchAvailability = async () => {
    if (!selectedDoctor || !selectedDate) return;
    
    try {
      setLoading(true);
      const dateStr = selectedDate.toISOString().split('T')[0];
      const data = await apiService.getTherapistAvailability(selectedDoctor.id, dateStr);
      setAvailableSlots(data.available_slots);
    } catch (err) {
      console.error('Error fetching availability:', err);
      setError('Unable to fetch availability');
    } finally {
      setLoading(false);
    }
  };

  const handleTherapySelect = (therapy: Therapy) => {
    setSelectedTherapy(therapy);
    setCurrentStep('schedule');
  };

  const handleScheduleConfirm = () => {
    if (!selectedTherapy || !selectedDate || !selectedSlot || !selectedDoctor) {
      setError('Please complete all scheduling details');
      return;
    }
    setCurrentStep('payment');
  };

  const handlePaymentComplete = async (payment: Payment) => {
    try {
      // Create the appointment
      const appointmentData = {
        patient_id: user.id,
        therapy_type: selectedTherapy!.name,
        therapist_id: selectedDoctor!.id,
        date: selectedDate!.toISOString().split('T')[0],
        time: selectedSlot!,
        duration: selectedTherapy!.duration,
        price: selectedTherapy!.price,
        notes: notes
      };

      const appointment = await apiService.createAppointment(appointmentData, user.access_token);
      setConfirmedAppointment(appointment);
      setCurrentStep('confirmation');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create appointment');
    }
  };

  const handlePaymentCancel = () => {
    setCurrentStep('schedule');
  };

  const resetBooking = () => {
    setSelectedTherapy(null);
    setSelectedDate(new Date());
    setSelectedSlot(null);
    setSelectedDoctor(null);
    setNotes('');
    setCurrentStep('therapy');
    setConfirmedAppointment(null);
    setError(null);
  };

  if (currentStep === 'confirmation' && confirmedAppointment) {
    return (
      <div className="p-6">
        <Card className="max-w-2xl mx-auto shadow-lg border-2 border-primary/20">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl text-primary">Appointment Confirmed!</CardTitle>
            <p className="text-muted-foreground">आपकी अपॉइंटमेंट कन्फर्म हो गई है</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Therapy</Label>
                <div className="font-medium">{confirmedAppointment.therapy_type}</div>
              </div>
              <div className="space-y-2">
                <Label>Date & Time</Label>
                <div className="font-medium">
                  {new Date(confirmedAppointment.date).toLocaleDateString('en-IN')} at {confirmedAppointment.time}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <div className="font-medium">{confirmedAppointment.duration} minutes</div>
              </div>
              <div className="space-y-2">
                <Label>Price</Label>
                <div className="font-medium">₹{confirmedAppointment.price.toLocaleString('en-IN')}</div>
              </div>
            </div>
            
            {confirmedAppointment.notes && (
              <div className="space-y-2">
                <Label>Notes</Label>
                <div className="text-muted-foreground">{confirmedAppointment.notes}</div>
              </div>
            )}

            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                You will receive a confirmation message shortly. Please arrive 15 minutes before your appointment time.
              </AlertDescription>
            </Alert>

            <div className="flex gap-4">
              <Button onClick={resetBooking} variant="outline" className="flex-1">
                Book Another
              </Button>
              <Button onClick={() => window.print()} className="flex-1">
                Print Confirmation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentStep === 'payment' && selectedTherapy) {
    return (
      <PaymentSystem
        user={user}
        appointment={{
          id: '',
          patient_id: user.id,
          therapy_type: selectedTherapy.name,
          therapist_id: selectedDoctor?.id || '',
          date: selectedDate!.toISOString().split('T')[0],
          time: selectedSlot!,
          duration: selectedTherapy.duration,
          status: 'scheduled',
          price: selectedTherapy.price,
          notes: notes,
          created_at: new Date().toISOString()
        }}
        amount={selectedTherapy.price}
        onPaymentComplete={handlePaymentComplete}
        onPaymentCancel={handlePaymentCancel}
      />
    );
  }

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30'
  ];

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-medium mb-2">Schedule Therapy Session</h1>
          <p className="text-muted-foreground">थेरेपी सत्र निर्धारित करें</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[
              { key: 'therapy', label: 'Select Therapy', icon: Lightbulb },
              { key: 'schedule', label: 'Choose Time', icon: CalendarIcon },
              { key: 'payment', label: 'Payment', icon: DollarSign },
              { key: 'confirmation', label: 'Confirmation', icon: CheckCircle }
            ].map((step, index) => {
              const isActive = step.key === currentStep;
              const isCompleted = ['therapy', 'schedule', 'payment'].indexOf(currentStep) > ['therapy', 'schedule', 'payment'].indexOf(step.key);
              
              return (
                <div key={step.key} className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isActive ? 'bg-primary text-primary-foreground' :
                    isCompleted ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                  }`}>
                    <step.icon className="w-5 h-5" />
                  </div>
                  <span className={`ml-2 text-sm ${isActive ? 'font-medium' : ''}`}>
                    {step.label}
                  </span>
                  {index < 3 && (
                    <div className={`w-8 h-0.5 mx-4 ${
                      isCompleted ? 'bg-primary' : 'bg-muted'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={currentStep} className="space-y-6">
          {/* Step 1: Select Therapy */}
          <TabsContent value="therapy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Choose Your Therapy</CardTitle>
                <p className="text-muted-foreground">अपनी चिकित्सा चुनें</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {therapies.map((therapy) => (
                    <Card 
                      key={therapy.id} 
                      className={`cursor-pointer hover:shadow-md transition-all duration-200 ${
                        selectedTherapy?.id === therapy.id ? 'border-primary shadow-md' : ''
                      }`}
                      onClick={() => handleTherapySelect(therapy)}
                    >
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div>
                            <h3 className="font-medium">{therapy.name}</h3>
                            <p className="text-sm text-muted-foreground">{therapy.nameHindi}</p>
                          </div>
                          
                          <p className="text-sm text-muted-foreground">{therapy.description}</p>
                          
                          <div className="flex justify-between items-center">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm">{therapy.duration} min</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <DollarSign className="w-4 h-4 text-muted-foreground" />
                                <span className="font-medium">₹{therapy.price.toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                            <Badge variant="outline">{therapy.category}</Badge>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-sm">Suitable for:</Label>
                            <div className="flex flex-wrap gap-1">
                              {therapy.suitableDosha.map((dosha) => (
                                <Badge key={dosha} variant="secondary" className="text-xs">
                                  {dosha}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Step 2: Schedule */}
          <TabsContent value="schedule" className="space-y-6">
            {selectedTherapy && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Selected Therapy Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle>Selected Therapy</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-medium">{selectedTherapy.name}</h3>
                        <p className="text-sm text-muted-foreground">{selectedTherapy.nameHindi}</p>
                      </div>
                      <div className="flex justify-between">
                        <span>Duration:</span>
                        <span>{selectedTherapy.duration} minutes</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Price:</span>
                        <span className="font-medium">₹{selectedTherapy.price.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Scheduling Form */}
                <Card>
                  <CardHeader>
                    <CardTitle>Schedule Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Doctor Selection */}
                    <div className="space-y-2">
                      <Label>Select Therapist</Label>
                      <Select onValueChange={(value) => {
                        const doctor = doctors.find(d => d.id === value);
                        setSelectedDoctor(doctor || null);
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a therapist" />
                        </SelectTrigger>
                        <SelectContent>
                          {doctors.map((doctor) => (
                            <SelectItem key={doctor.id} value={doctor.id}>
                              {doctor.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Date Selection */}
                    <div className="space-y-2">
                      <Label>Select Date</Label>
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        disabled={(date) => date < new Date() || date.getDay() === 0}
                        className="rounded-md border"
                      />
                    </div>

                    {/* Time Slot Selection */}
                    {selectedDoctor && selectedDate && (
                      <div className="space-y-2">
                        <Label>Available Time Slots</Label>
                        {loading ? (
                          <div className="flex items-center justify-center p-4">
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            <span className="ml-2">Loading availability...</span>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {availableSlots.map((slot) => (
                              <Button
                                key={slot}
                                variant={selectedSlot === slot ? "default" : "outline"}
                                size="sm"
                                onClick={() => setSelectedSlot(slot)}
                              >
                                {slot}
                              </Button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Notes */}
                    <div className="space-y-2">
                      <Label>Special Notes (Optional)</Label>
                      <Textarea
                        placeholder="Any special requirements or health conditions..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>

                    <div className="flex gap-4">
                      <Button 
                        variant="outline" 
                        onClick={() => setCurrentStep('therapy')} 
                        className="flex-1"
                      >
                        Back
                      </Button>
                      <Button 
                        onClick={handleScheduleConfirm}
                        disabled={!selectedTherapy || !selectedDate || !selectedSlot || !selectedDoctor}
                        className="flex-1"
                      >
                        Continue to Payment
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TherapyScheduling;