import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  Clock,
  AlertCircle,
  CheckCircle,
  Phone,
  FileText,
  Activity,
  User
} from "lucide-react";

interface DoctorDashboardProps {
  user?: any;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ user }) => {
  const todaysPatients = [
    {
      id: 1,
      name: 'Raj Kumar',
      age: 68,
      time: '10:00 AM',
      therapy: 'Abhyanga',
      status: 'upcoming',
      dosha: 'Vata',
      phone: '+91 98765 43210'
    },
    {
      id: 2,
      name: 'Sunita Devi',
      age: 55,
      time: '2:00 PM',
      therapy: 'Shirodhara',
      status: 'completed',
      dosha: 'Pitta',
      phone: '+91 98765 43211'
    },
    {
      id: 3,
      name: 'Mohan Singh',
      age: 72,
      time: '4:30 PM',
      therapy: 'Panchakarma',
      status: 'upcoming',
      dosha: 'Kapha',
      phone: '+91 98765 43212'
    }
  ];

  const stats = {
    totalPatients: 45,
    todaysAppointments: 8,
    completedToday: 5,
    pendingToday: 3
  };

  const recentAlerts = [
    { patient: 'Raj Kumar', message: 'Blood pressure elevated - needs attention', type: 'warning' },
    { patient: 'Sunita Devi', message: 'Excellent progress in stress reduction', type: 'success' },
    { patient: 'Mohan Singh', message: 'Missed last appointment - follow up needed', type: 'info' }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-br from-primary/10 via-accent/20 to-secondary/30 rounded-2xl p-6">
        <h1 className="text-2xl font-medium text-foreground mb-2">Welcome, Dr. Ayurvedacharya!</h1>
        <p className="text-muted-foreground">Today you have {stats.todaysAppointments} appointments scheduled</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div className="text-2xl font-medium">{stats.totalPatients}</div>
            <p className="text-sm text-muted-foreground">Total Patients</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-2xl font-medium">{stats.todaysAppointments}</div>
            <p className="text-sm text-muted-foreground">Today's Appointments</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-2xl font-medium">{stats.completedToday}</div>
            <p className="text-sm text-muted-foreground">Completed Today</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div className="text-2xl font-medium">{stats.pendingToday}</div>
            <p className="text-sm text-muted-foreground">Pending Today</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Patients */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Today's Patients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todaysPatients.map((patient) => (
                <div key={patient.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10">
                          {patient.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-medium">{patient.name}</h3>
                        <p className="text-sm text-muted-foreground">Age: {patient.age}</p>
                      </div>
                    </div>
                    <Badge 
                      variant={patient.status === 'completed' ? 'default' : 'secondary'}
                      className={patient.status === 'completed' ? 'bg-green-100 text-green-700' : ''}
                    >
                      {patient.status === 'completed' ? 'Completed' : patient.time}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                    <span>Therapy: {patient.therapy}</span>
                    <span>Dosha: {patient.dosha}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <FileText className="w-4 h-4 mr-2" />
                      View Records
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Phone className="w-4 h-4 mr-2" />
                      Call Patient
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              Patient Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAlerts.map((alert, index) => (
                <div key={index} className="border-l-4 border-l-primary/30 pl-4 py-2">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{alert.patient}</span>
                    <Badge 
                      variant="outline" 
                      className={
                        alert.type === 'warning' ? 'border-orange-200 text-orange-700' :
                        alert.type === 'success' ? 'border-green-200 text-green-700' :
                        'border-blue-200 text-blue-700'
                      }
                    >
                      {alert.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{alert.message}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-16 flex-col gap-2">
              <FileText className="w-6 h-6" />
              Create Prescription
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-2">
              <Calendar className="w-6 h-6" />
              Schedule Therapy
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-2">
              <Activity className="w-6 h-6" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DoctorDashboard;