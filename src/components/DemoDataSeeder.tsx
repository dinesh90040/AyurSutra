import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { apiService, type User } from '../utils/apiService';
import { Loader2, Database, CheckCircle } from "lucide-react";

interface DemoDataSeederProps {
  user: User;
}

const DemoDataSeeder: React.FC<DemoDataSeederProps> = ({ user }) => {
  const [seeding, setSeeding] = useState(false);
  const [seeded, setSeeded] = useState(false);
  const [error, setError] = useState('');

  const seedDemoData = async () => {
    setSeeding(true);
    setError('');
    
    try {
      // First setup demo accounts on the backend
      await apiService.setupDemo();
      // Update patient profile with demo data
      if (user.userType === 'patient') {
        await apiService.updatePatient(user.id, {
          dosha_primary: 'Vata',
          dosha_secondary: 'Pitta',
          medical_history: [
            {
              condition: 'Hypertension',
              conditionHindi: 'उच्च रक्तचाप',
              status: 'Active',
              medication: 'Amlodipine 5mg'
            },
            {
              condition: 'Arthritis',
              conditionHindi: 'गठिया',
              status: 'Managed',
              medication: 'Ayurvedic herbs'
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
        }, user.access_token);

        // Create demo appointments
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        await apiService.createAppointment({
          patient_id: user.id,
          therapy_type: 'Abhyanga',
          date: today.toISOString().split('T')[0],
          time: '14:00',
          duration: 90,
          price: 2500,
          notes: 'Full body massage with warm herbal oils'
        }, user.access_token);

        await apiService.createAppointment({
          patient_id: user.id,
          therapy_type: 'Shirodhara',
          date: tomorrow.toISOString().split('T')[0],
          time: '10:30',
          duration: 60,
          price: 3500,
          notes: 'Stress reduction and mental calm therapy'
        }, user.access_token);

        await apiService.createAppointment({
          patient_id: user.id,
          therapy_type: 'Panchakarma',
          date: nextWeek.toISOString().split('T')[0],
          time: '09:00',
          duration: 480, // 8 hours
          price: 25000,
          notes: 'Complete detoxification program - Day 1'
        }, user.access_token);

        // Record some wellness data
        await apiService.recordWellness(user.id, {
          overall_score: 78,
          stress_level: 65,
          sleep_quality: 85,
          energy_level: 72,
          notes: 'Feeling good overall, sleep has improved significantly'
        }, user.access_token);
      }

      setSeeded(true);
    } catch (err: any) {
      console.log('Error seeding demo data:', err);
      setError(err.message || 'Failed to seed demo data');
    } finally {
      setSeeding(false);
    }
  };

  if (seeded) {
    return (
      <Card className="shadow-sm border-2 border-green-200 bg-green-50">
        <CardContent className="p-4 text-center">
          <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-3" />
          <h3 className="font-medium text-green-800 mb-2">Demo Data Loaded!</h3>
          <p className="text-sm text-green-700">
            Sample appointments, patient profile, and wellness data have been created. 
            Refresh the page to see your populated dashboard.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          Demo Data Setup
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Welcome to AyurSutra! To see the full functionality, we can populate your account with demo data including:
          </p>
          
          <ul className="text-sm space-y-2">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              Patient profile with dosha analysis
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              Sample appointments (Abhyanga, Shirodhara, Panchakarma)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              Medical history and allergies
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              Wellness tracking data
            </li>
          </ul>

          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              onClick={seedDemoData}
              disabled={seeding}
              className="flex-1"
            >
              {seeding ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Setting up...
                </>
              ) : (
                <>
                  <Database className="w-4 h-4 mr-2" />
                  Load Demo Data
                </>
              )}
            </Button>
            <Button variant="outline" className="flex-1">
              Skip for Now
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DemoDataSeeder;