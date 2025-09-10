import React from 'react';
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { 
  Calendar, 
  User, 
  Stethoscope, 
  BookOpen, 
  BarChart3, 
  CreditCard, 
  Settings,
  Mic,
  Volume2,
  Home,
  Brain
} from "lucide-react";

interface NavigationProps {
  userType: 'patient' | 'doctor' | 'admin';
  currentView: string;
  onViewChange: (view: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ userType, currentView, onViewChange }) => {
  const getMenuItems = () => {
    switch (userType) {
      case 'patient':
        return [
          { key: 'dashboard', label: 'डैशबोर्ड', icon: Home },
          { key: 'dosha-assessment', label: 'दोष मूल्यांकन', icon: Brain },
          { key: 'schedule', label: 'थेरेपी शेड्यूल', icon: Calendar },
          { key: 'profile', label: 'प्रोफाइल', icon: User },
          { key: 'catalog', label: 'थेरेपी कैटलॉग', icon: BookOpen },
          { key: 'payments', label: 'भुगतान', icon: CreditCard },
        ];
      case 'doctor':
        return [
          { key: 'dashboard', label: 'Doctor Dashboard', icon: Home },
          { key: 'patients', label: 'Patient List', icon: User },
          { key: 'schedule', label: 'Schedule', icon: Calendar },
          { key: 'analytics', label: 'Analytics', icon: BarChart3 },
          { key: 'catalog', label: 'Therapy Catalog', icon: BookOpen },
        ];
      case 'admin':
        return [
          { key: 'dashboard', label: 'Admin Dashboard', icon: Home },
          { key: 'analytics', label: 'Analytics', icon: BarChart3 },
          { key: 'patients', label: 'All Patients', icon: User },
          { key: 'doctors', label: 'Staff Management', icon: Stethoscope },
          { key: 'settings', label: 'Settings', icon: Settings },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="w-64 h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <span className="text-primary-foreground text-xl">आ</span>
          </div>
          <div>
            <h1 className="text-lg font-medium text-sidebar-foreground">AyurSutra</h1>
            <p className="text-sm text-muted-foreground">
              {userType === 'patient' ? 'रोगी पोर्टल' : 
               userType === 'doctor' ? 'Doctor Portal' : 'Admin Portal'}
            </p>
          </div>
        </div>
      </div>

      {/* Voice Assistant Button for Patients */}
      {userType === 'patient' && (
        <div className="p-4 border-b border-sidebar-border">
          <Button 
            variant="outline" 
            className="w-full justify-start gap-3 h-12 text-base"
            onClick={() => alert('Voice assistant activated')}
          >
            <Mic className="w-5 h-5" />
            आवाज़ सहायक
            <Volume2 className="w-4 h-4 ml-auto" />
          </Button>
        </div>
      )}

      {/* Navigation Menu */}
      <div className="flex-1 p-4">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.key;
            
            return (
              <Button
                key={item.key}
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start gap-3 h-12 text-base ${
                  isActive ? 'bg-primary text-primary-foreground' : ''
                }`}
                onClick={() => onViewChange(item.key)}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Button>
            );
          })}
        </nav>
      </div>

      {/* Emergency Contact (for patients) */}
      {userType === 'patient' && (
        <div className="p-4 border-t border-sidebar-border">
          <Button 
            variant="destructive" 
            className="w-full justify-start gap-3 h-12 text-base"
            onClick={() => alert('Emergency contact initiated')}
          >
            <Stethoscope className="w-5 h-5" />
            आपातकाल संपर्क
          </Button>
        </div>
      )}
    </div>
  );
};

export default Navigation;