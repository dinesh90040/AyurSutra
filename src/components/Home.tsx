import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Volume2, Globe, Phone, Shield, Stethoscope, User } from "lucide-react";

interface HomeProps {
  onGetStarted: () => void;
  onLogin?: () => void;
}

const Home: React.FC<HomeProps> = ({ onGetStarted, onLogin }) => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary/10 via-accent/20 to-secondary/30 p-10">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground text-3xl font-bold">आ</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-3">AyurSutra</h1>
          <p className="text-lg text-muted-foreground mb-1">Panchakarma Patient Management & Therapy Scheduling</p>
          <p className="text-primary font-medium mb-8">आयुर्वेदिक स्वास्थ्य प्रबंधन प्रणाली</p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" onClick={onGetStarted} className="h-12 px-8">Get Started</Button>
            <Button size="lg" variant="outline" onClick={onLogin || onGetStarted} className="h-12 px-8">Sign In</Button>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="shadow-sm border border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Volume2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-medium mb-2">Voice Navigation</h3>
              <p className="text-sm text-muted-foreground">आवाज़ में नेवीगेट करें - बुजुर्गों के लिए सुविधाजनक</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-medium mb-2">Multi-Language</h3>
              <p className="text-sm text-muted-foreground">हिंदी, मराठी, English - Multiple regional languages</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-medium mb-2">Easy Booking</h3>
              <p className="text-sm text-muted-foreground">Simple appointment booking with smart recommendations</p>
            </CardContent>
          </Card>
        </div>

        {/* Portals Preview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="shadow-lg border-2 border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-medium mb-2">Patient Portal</h3>
              <p className="text-primary font-medium mb-3">रोगी पोर्टल</p>
              <p className="text-sm text-muted-foreground mb-4">Book appointments, track wellness progress</p>
              <div className="space-x-2">
                <Badge variant="outline">Voice</Badge>
                <Badge variant="outline">Hindi/Marathi</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Stethoscope className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-medium mb-2">Doctor Portal</h3>
              <p className="text-primary font-medium mb-3">चिकित्सक पोर्टल</p>
              <p className="text-sm text-muted-foreground mb-4">Manage patients, prescriptions, schedule</p>
              <div className="space-x-2">
                <Badge variant="outline">Analytics</Badge>
                <Badge variant="outline">E-Prescriptions</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-medium mb-2">Admin Portal</h3>
              <p className="text-primary font-medium mb-3">प्रशासक पोर्टल</p>
              <p className="text-sm text-muted-foreground mb-4">System management, reporting</p>
              <div className="space-x-2">
                <Badge variant="outline">Reports</Badge>
                <Badge variant="outline">Settings</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Visual */}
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
};

export default Home;


