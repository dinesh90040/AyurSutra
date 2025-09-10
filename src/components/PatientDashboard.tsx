import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { ImageWithFallback } from './figma/ImageWithFallback';
import DemoDataSeeder from './DemoDataSeeder';
import { apiService, type User, type Patient, type Appointment, type WellnessEntry } from '../utils/apiService';
import { 
  Calendar, 
  Clock, 
  Pill, 
  Heart, 
  TrendingUp, 
  Bell,
  MapPin,
  User as UserIcon,
  Phone,
  Loader2,
  AlertCircle
} from "lucide-react";

interface PatientDashboardProps {
  user: User;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ user }) => {
  const [patientData, setPatientData] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPatientData();
  }, [user.id]);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Load patient profile
      const profile = await apiService.getPatient(user.id, user.access_token);
      setPatientData(profile);
      
      // Load appointments
      const userAppointments = await apiService.getPatientAppointments(user.id, user.access_token);
      setAppointments(userAppointments);
      
    } catch (err: any) {
      console.log('Error loading patient data:', err);
      setError(err.message || 'Failed to load patient data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="shadow-sm border-destructive/20">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-4" />
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={loadPatientData} variant="outline">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  // Get today's and upcoming appointments
  const today = new Date().toISOString().split('T')[0];
  const upcomingAppointments = appointments
    .filter(apt => apt.date >= today && apt.status === 'scheduled')
    .sort((a, b) => new Date(a.date + ' ' + a.time).getTime() - new Date(b.date + ' ' + b.time).getTime())
    .slice(0, 2);

  const todaysReminders = [
    { time: '8:00 AM', task: 'त्रिफला चूर्ण - खाली पेट', type: 'medicine' },
    { time: '12:00 PM', task: 'योगासन - 30 मिनट', type: 'exercise' },
    { time: '7:00 PM', task: 'गुनगुना दूध - हल्दी के साथ', type: 'diet' }
  ];

  const wellnessScore = patientData?.wellness_score || {
    overall: 50,
    stress: 50,
    sleep: 50,
    energy: 50
  };

  // Show demo data seeder if no patient data exists
  if (!patientData || (!patientData.dosha_primary && appointments.length === 0)) {
    return (
      <div className="p-6 space-y-6">
        <DemoDataSeeder user={user} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-accent/20 to-secondary/30 p-8">
        <div className="relative z-10">
          <h1 className="text-2xl font-medium text-foreground mb-2">नमस्ते, {user.name}!</h1>
          <p className="text-muted-foreground text-lg">आपका आज का स्वास्थ्य स्कोर {wellnessScore.overall}% है - {wellnessScore.overall > 70 ? 'बेहतरीन!' : wellnessScore.overall > 50 ? 'अच्छा!' : 'सुधार की गुंजाइश है।'}</p>
        </div>
        <div className="absolute top-4 right-4 opacity-20">
          <ImageWithFallback 
            src="https://images.unsplash.com/photo-1726146198281-750e8308f785?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxheXVydmVkYSUyMGxlYXZlcyUyMG1lZGl0YXRpb258ZW58MXx8fHwxNzU3MDU3MTg3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Ayurveda leaves"
            className="w-32 h-32 object-cover rounded-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <Card className="shadow-sm border-2 border-primary/10">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Calendar className="w-5 h-5 text-primary" />
              आज का कार्यक्रम
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingAppointments.length > 0 ? (
              <div className="bg-accent/30 rounded-xl p-4 border border-primary/20">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-lg">{upcomingAppointments[0].therapy_type}</h3>
                    <p className="text-muted-foreground">{upcomingAppointments[0].duration} min</p>
                  </div>
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    {upcomingAppointments[0].time}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <UserIcon className="w-4 h-4" />
                    {upcomingAppointments[0].therapist_id ? 'Dr. Assigned' : 'To be assigned'}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(upcomingAppointments[0].date).toLocaleDateString('hi-IN')}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" className="flex-1">
                    <Phone className="w-4 h-4 mr-2" />
                    कॉल करें
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Calendar className="w-4 h-4 mr-2" />
                    रीशेड्यूल
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-muted/50 rounded-xl p-6 text-center">
                <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">कोई आगामी अपॉइंटमेंट नहीं</p>
                <Button>
                  <Calendar className="w-4 h-4 mr-2" />
                  अपॉइंटमेंट बुक करें
                </Button>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button variant="outline" className="h-12 justify-start gap-3">
                <Calendar className="w-4 h-4" />
                अपॉइंटमेंट बुक करें
              </Button>
              <Button variant="outline" className="h-12 justify-start gap-3">
                <Clock className="w-4 h-4" />
                रीशेड्यूल करें
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Today's Reminders */}
        <Card className="shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Bell className="w-5 h-5 text-primary" />
              आज के रिमाइंडर
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaysReminders.map((reminder, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                  <div className="flex-shrink-0">
                    {reminder.type === 'medicine' && <Pill className="w-5 h-5 text-green-600" />}
                    {reminder.type === 'exercise' && <Heart className="w-5 h-5 text-red-500" />}
                    {reminder.type === 'diet' && <Clock className="w-5 h-5 text-orange-500" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{reminder.task}</p>
                    <p className="text-sm text-muted-foreground">{reminder.time}</p>
                  </div>
                  <Button variant="ghost" size="sm">
                    ✓
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Wellness Progress */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <TrendingUp className="w-5 h-5 text-primary" />
            स्वास्थ्य प्रगति
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-medium text-primary">{wellnessScore.overall}%</span>
              </div>
              <h3 className="font-medium">समग्र स्वास्थ्य</h3>
              <Progress value={wellnessScore.overall} className="mt-2" />
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-medium text-blue-600">{wellnessScore.stress}%</span>
              </div>
              <h3 className="font-medium">तनाव नियंत्रण</h3>
              <Progress value={wellnessScore.stress} className="mt-2" />
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-medium text-purple-600">{wellnessScore.sleep}%</span>
              </div>
              <h3 className="font-medium">नींद की गुणवत्ता</h3>
              <Progress value={wellnessScore.sleep} className="mt-2" />
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-medium text-green-600">{wellnessScore.energy}%</span>
              </div>
              <h3 className="font-medium">ऊर्जा स्तर</h3>
              <Progress value={wellnessScore.energy} className="mt-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card className="shadow-sm border border-accent">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-xl">💡</span>
            </div>
            <div>
              <h3 className="font-medium mb-2">आज का आयुर्वेदिक सुझाव</h3>
              <p className="text-muted-foreground">
                सुबह खाली पेट गुनगुना पानी पिएं और उसमें नींबू मिलाएं। यह आपके पाचन तंत्र को बेहतर बनाता है।
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientDashboard;