import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { apiService } from '../utils/apiService';
import { 
  User, 
  Phone, 
  Mail, 
  Lock,
  Stethoscope,
  Shield,
  Loader2
} from "lucide-react";

interface AuthSystemProps {
  onAuthSuccess: (user: any) => void;
}

function AuthSystem({ onAuthSuccess }: AuthSystemProps) {
  const [mode, setMode] = useState('login');
  const [userType, setUserType] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });

  // No automatic session checking since we're handling everything through our API
  useEffect(() => {
    // Could implement session persistence with localStorage if needed
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSignup = async () => {
    setLoading(true);
    setError('');
    
    try {
      if (!formData.email || !formData.password || !formData.name) {
        throw new Error('Please fill in all required fields');
      }

      await apiService.signup({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        phone: formData.phone,
        userType
      });

      // Auto-login after signup
      await handleLogin();
    } catch (err: any) {
      console.log('Signup error:', err);
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      if (!formData.email || !formData.password) {
        throw new Error('Please enter email and password');
      }

      const loginResponse = await apiService.login(formData.email, formData.password);
      
      if (loginResponse.user && loginResponse.access_token) {
        onAuthSuccess({
          id: loginResponse.user.id,
          email: loginResponse.user.email,
          name: loginResponse.user.name || formData.email.split('@')[0],
          userType: loginResponse.user.userType,
          access_token: loginResponse.access_token
        });
      }
    } catch (err: any) {
      console.log('Login error:', err);
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const getUserTypeIcon = (type: string) => {
    switch (type) {
      case 'patient': return <User className="w-5 h-5" />;
      case 'doctor': return <Stethoscope className="w-5 h-5" />;
      case 'admin': return <Shield className="w-5 h-5" />;
      default: return <User className="w-5 h-5" />;
    }
  };

  const getUserTypeLabel = (type: string) => {
    switch (type) {
      case 'patient': return { en: 'Patient', hi: 'रोगी' };
      case 'doctor': return { en: 'Doctor', hi: 'चिकित्सक' };
      case 'admin': return { en: 'Admin', hi: 'प्रशासक' };
      default: return { en: 'Patient', hi: 'रोगी' };
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground text-2xl font-bold">आ</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">AyurSutra</h1>
          <p className="text-muted-foreground mt-2">
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </p>
          <p className="text-primary font-medium">
            {mode === 'login' ? 'अपने खाते में साइन इन करें' : 'अपना खाता बनाएं'}
          </p>
        </div>

        <Card className="shadow-lg border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="text-center">
              {mode === 'login' ? 'Login' : 'Sign Up'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* User Type Selection (for signup) */}
            {mode === 'signup' && (
              <div>
                <Label className="text-sm font-medium mb-3 block">Account Type</Label>
                <div className="grid grid-cols-3 gap-2">
                  {['patient', 'doctor', 'admin'].map((type) => (
                    <Button
                      key={type}
                      type="button"
                      variant={userType === type ? 'default' : 'outline'}
                      size="sm"
                      className="flex-col h-auto py-3 gap-1"
                      onClick={() => setUserType(type as any)}
                    >
                      {getUserTypeIcon(type)}
                      <span className="text-xs">{getUserTypeLabel(type).en}</span>
                      <span className="text-xs text-primary">{getUserTypeLabel(type).hi}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Name field (for signup) */}
            {mode === 'signup' && (
              <div>
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Name / नाम
                </Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter your full name"
                  className="bg-input-background"
                  required
                />
              </div>
            )}

            {/* Phone field (for signup) */}
            {mode === 'signup' && (
              <div>
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone / फ़ोन
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  className="bg-input-background"
                />
              </div>
            )}

            {/* Email field */}
            <div>
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email / ईमेल
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="your.email@example.com"
                className="bg-input-background"
                required
              />
            </div>

            {/* Password field */}
            <div>
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Password / पासवर्ड
              </Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="Enter your password"
                className="bg-input-background"
                required
              />
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20">
                {error}
              </div>
            )}

            {/* Submit button */}
            <Button 
              onClick={mode === 'login' ? handleLogin : handleSignup}
              disabled={loading}
              className="w-full h-12 text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Please wait...
                </>
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </Button>

            {/* Mode toggle */}
            <div className="text-center">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login');
                  setError('');
                }}
                className="text-sm"
              >
                {mode === 'login' 
                  ? "Don't have an account? Sign up" 
                  : "Already have an account? Sign in"
                }
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Demo accounts info */}
        <Card className="shadow-sm bg-accent/20 border border-primary/20">
          <CardContent className="p-4">
            <h3 className="font-medium mb-2 text-center">Demo Accounts</h3>
            <div className="text-xs space-y-1 text-muted-foreground mb-3">
              <p><strong>Patient:</strong> patient@demo.com / password123</p>
              <p><strong>Doctor:</strong> doctor@demo.com / password123</p>
              <p><strong>Admin:</strong> admin@demo.com / password123</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
              onClick={() => {
                setFormData({
                  email: 'patient@demo.com',
                  password: 'password123',
                  name: 'राज कुमार',
                  phone: '+91 98765 43210'
                });
                setUserType('patient');
                setMode('login');
              }}
            >
              Use Demo Patient Account
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AuthSystem;