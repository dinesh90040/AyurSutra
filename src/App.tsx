import React, { useState } from 'react';
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import Navigation from './components/Navigation';
import Home from './components/Home';
import PatientDashboard from './components/PatientDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import TherapyCatalog from './components/TherapyCatalog';
import PatientProfile from './components/PatientProfile';
import TherapyScheduling from './components/TherapyScheduling';
import AuthSystem from './components/AuthSystem';
import DoshaAssessment from './components/DoshaAssessment';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import PaymentSystem from './components/PaymentSystem';
import type { User } from './utils/apiService';
import { 
  User as UserIcon, 
  Stethoscope, 
  Shield,
  Phone,
  Globe,
  Volume2,
  LogOut
} from "lucide-react";

type UserType = 'patient' | 'doctor' | 'admin';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [showUserSelector, setShowUserSelector] = useState(false);
  const [showHome, setShowHome] = useState(true);

  const handleAuthSuccess = (userData: User) => {
    setUser(userData);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    // Clear user session
    setUser(null);
    setCurrentView('dashboard');
    setShowUserSelector(false);
  };

  // If not authenticated, show Home first, then Auth
  if (!user) {
    if (showHome) {
      return (
        <Home 
          onGetStarted={() => setShowHome(false)}
          onLogin={() => setShowHome(false)}
        />
      );
    }
    return <AuthSystem onAuthSuccess={handleAuthSuccess} />;
  }

  // If showing user selector, display the welcome screen
  if (showUserSelector) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header with Ayurvedic styling */}
        <div className="bg-gradient-to-br from-primary/10 via-accent/20 to-secondary/30 p-8">
          <div className="max-w-6xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-3xl font-bold">आ</span>
              </div>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              AyurSutra
            </h1>
            <p className="text-xl text-muted-foreground mb-2">
              आयुर्वेदिक स्वास्थ्य प्रबंधन प्रणाली
            </p>
            <p className="text-lg text-muted-foreground">
              Panchakarma Patient Management & Therapy Scheduling
            </p>
          </div>
        </div>

        {/* Features showcase */}
        <div className="max-w-6xl mx-auto p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="shadow-sm border border-primary/20">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Volume2 className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-medium mb-2">Voice Navigation</h3>
                <p className="text-sm text-muted-foreground">
                  आवाज़ में नेवीगेट करें - बुजुर्गों के लिए सुविधाजनक
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-primary/20">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-medium mb-2">Multi-Language</h3>
                <p className="text-sm text-muted-foreground">
                  हिंदी, मराठी, English - Multiple regional languages
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-primary/20">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-medium mb-2">Easy Booking</h3>
                <p className="text-sm text-muted-foreground">
                  Simple appointment booking with smart recommendations
                </p>
              </CardContent>
            </Card>
          </div>

          {/* User Type Selection */}
          <Card className="shadow-lg border-2 border-primary/20 max-w-4xl mx-auto">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl">Choose Your Portal</CardTitle>
              <p className="text-muted-foreground">अपना पोर्टल चुनें</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Patient Portal */}
                <div 
                  className="border-2 border-primary/20 rounded-2xl p-6 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                  onClick={() => {
                    setUser({...user!, userType: 'patient'});
                    setShowUserSelector(false);
                  }}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <UserIcon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-medium mb-2">Patient Portal</h3>
                    <p className="text-primary font-medium mb-3">रोगी पोर्टल</p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Book appointments, track wellness progress, view therapy schedules
                    </p>
                    <div className="space-y-2">
                      <Badge variant="outline" className="mr-2">Voice Support</Badge>
                      <Badge variant="outline" className="mr-2">Hindi/Marathi</Badge>
                      <Badge variant="outline">Elderly Friendly</Badge>
                    </div>
                  </div>
                </div>

                {/* Doctor Portal */}
                <div 
                  className="border-2 border-primary/20 rounded-2xl p-6 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                  onClick={() => {
                    setUser({...user!, userType: 'doctor'});
                    setShowUserSelector(false);
                  }}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Stethoscope className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-medium mb-2">Doctor Portal</h3>
                    <p className="text-primary font-medium mb-3">चिकित्सक पोर्टल</p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Manage patients, create prescriptions, track treatment progress
                    </p>
                    <div className="space-y-2">
                      <Badge variant="outline" className="mr-2">Patient Management</Badge>
                      <Badge variant="outline" className="mr-2">Analytics</Badge>
                      <Badge variant="outline">Prescriptions</Badge>
                    </div>
                  </div>
                </div>

                {/* Admin Portal */}
                <div 
                  className="border-2 border-primary/20 rounded-2xl p-6 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                  onClick={() => {
                    setUser({...user!, userType: 'admin'});
                    setShowUserSelector(false);
                  }}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Shield className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-medium mb-2">Admin Portal</h3>
                    <p className="text-primary font-medium mb-3">प्रशासक पोर्टल</p>
                    <p className="text-sm text-muted-foreground mb-4">
                      System management, analytics, staff coordination, reports
                    </p>
                    <div className="space-y-2">
                      <Badge variant="outline" className="mr-2">Staff Management</Badge>
                      <Badge variant="outline" className="mr-2">Reports</Badge>
                      <Badge variant="outline">System Settings</Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Demo Note */}
              <div className="mt-8 p-4 bg-accent/30 rounded-lg border border-primary/20">
                <p className="text-center text-sm text-muted-foreground">
                  <strong>Demo Mode:</strong> This is a prototype showcasing AyurSutra's comprehensive features. 
                  In production, users would login with OTP/mobile authentication.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Ayurvedic visual element */}
          <div className="text-center mt-12">
            <ImageWithFallback 
              src="https://images.unsplash.com/photo-1705083649602-03c5fbae2e89?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxheXVydmVkaWMlMjBoZXJicyUyMG5hdHVyYWx8ZW58MXx8fHwxNzU2OTc3MzgyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Ayurvedic herbs"
              className="w-48 h-32 object-cover rounded-2xl mx-auto opacity-60"
            />
          </div>
        </div>
      </div>
    );
  }

  // Main application interface
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return user.userType === 'patient'
          ? <PatientDashboard user={user} />
          : user.userType === 'doctor'
            ? <DoctorDashboard user={user} />
            : <AnalyticsDashboard user={user} />;
      case 'schedule':
        return <TherapyScheduling user={user} />;
      case 'profile':
        return <PatientProfile user={user} />;
      case 'catalog':
        return <TherapyCatalog user={user} />;
      case 'dosha-assessment':
        return <DoshaAssessment user={user} />;
      case 'patients':
        return (
          <div className="p-6">
            <h1 className="text-2xl font-medium mb-4">Patient Management</h1>
            <p className="text-muted-foreground">Patient list and management interface would be implemented here.</p>
          </div>
        );
      case 'analytics':
        return <AnalyticsDashboard user={user} />;
      case 'payments':
        return (
          <PaymentSystem 
            user={user} 
            amount={2500} 
            onPaymentComplete={(payment) => {
              console.log('Payment completed:', payment);
              setCurrentView('dashboard');
            }}
            onPaymentCancel={() => setCurrentView('dashboard')}
          />
        );
      case 'settings':
        return (
          <div className="p-6">
            <h1 className="text-2xl font-medium mb-4">System Settings</h1>
            <p className="text-muted-foreground">System configuration and settings interface would be implemented here.</p>
          </div>
        );
      default:
        return user.userType === 'patient' ? <PatientDashboard user={user} /> : <DoctorDashboard user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Navigation Sidebar */}
      <Navigation 
        userType={user.userType} 
        currentView={currentView} 
        onViewChange={setCurrentView}
      />
      
      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Top Bar with user switching */}
        <div className="bg-card border-b border-border p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-medium capitalize">{user.userType} Portal</h2>
            <Badge variant="outline">Connected</Badge>
            <span className="text-sm text-muted-foreground">Welcome, {user.name}</span>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowUserSelector(true)}
              className="gap-2"
            >
              <UserIcon className="w-4 h-4" />
              Switch User
            </Button>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
        
        {/* Content Area */}
        <main className="bg-background">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}