import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Separator } from "./ui/separator";
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  User, 
  Phone, 
  Mail, 
  Calendar,
  MapPin,
  Edit,
  Mic,
  Wind,
  Flame,
  Droplets,
  Heart,
  AlertTriangle,
  FileText
} from "lucide-react";

interface PatientProfileProps {
  user?: any;
}

const PatientProfile: React.FC<PatientProfileProps> = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'राज कुमार',
    nameEnglish: 'Raj Kumar',
    age: 68,
    phone: '+91 98765 43210',
    email: 'raj.kumar@email.com',
    address: 'गांधी नगर, नई दिल्ली',
    emergencyContact: '+91 98765 43211',
    primaryDosha: 'Vata',
    secondaryDosha: 'Pitta'
  });

  const doshaCharacteristics = {
    Vata: {
      icon: <Wind className="w-5 h-5" />,
      color: 'bg-blue-100 text-blue-700',
      traits: ['Quick thinking', 'Active', 'Creative', 'Tends to be cold'],
      traitsHindi: ['तेज़ सोच', 'सक्रिय', 'रचनात्मक', 'ठंड लगने की प्रवृत्ति']
    },
    Pitta: {
      icon: <Flame className="w-5 h-5" />,
      color: 'bg-red-100 text-red-700',
      traits: ['Strong digestion', 'Leadership qualities', 'Focused', 'Heat sensitivity'],
      traitsHindi: ['मजबूत पाचन', 'नेतृत्व गुण', 'केंद्रित', 'गर्मी संवेदनशीलता']
    },
    Kapha: {
      icon: <Droplets className="w-5 h-5" />,
      color: 'bg-green-100 text-green-700',
      traits: ['Strong immunity', 'Calm nature', 'Good memory', 'Slow metabolism'],
      traitsHindi: ['मजबूत प्रतिरक्षा', 'शांत स्वभाव', 'अच्छी स्मृति', 'धीमा मेटाबॉलिज्म']
    }
  };

  const medicalHistory = [
    { condition: 'Hypertension', conditionHindi: 'उच्च रक्तचाप', status: 'Active', medication: 'Amlodipine 5mg' },
    { condition: 'Arthritis', conditionHindi: 'गठिया', status: 'Managed', medication: 'Ayurvedic herbs' },
    { condition: 'Diabetes Type 2', conditionHindi: 'मधुमेह टाइप 2', status: 'Controlled', medication: 'Metformin 500mg' }
  ];

  const allergies = [
    'Shellfish', 'पेनिसिलिन (Penicillin)', 'Pollen'
  ];

  const currentTreatments = [
    { therapy: 'Abhyanga', frequency: '2x week', startDate: '2024-01-15', progress: 75 },
    { therapy: 'Shirodhara', frequency: '1x week', startDate: '2024-01-20', progress: 60 }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 via-accent/20 to-secondary/30 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                रा
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-medium">{profileData.name}</h1>
              <p className="text-muted-foreground">{profileData.nameEnglish} • आयु: {profileData.age}</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setIsEditing(!isEditing)}
            className="gap-2"
          >
            <Edit className="w-4 h-4" />
            {isEditing ? 'सेव करें' : 'एडिट करें'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              व्यक्तिगत जानकारी
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">नाम</Label>
                <Input 
                  id="name" 
                  value={profileData.name} 
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
              <div>
                <Label htmlFor="age">आयु</Label>
                <Input 
                  id="age" 
                  value={profileData.age} 
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                फ़ोन नंबर
              </Label>
              <Input 
                id="phone" 
                value={profileData.phone} 
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            
            <div>
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                ईमेल
              </Label>
              <Input 
                id="email" 
                value={profileData.email} 
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            
            <div>
              <Label htmlFor="address" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                पता
              </Label>
              <Textarea 
                id="address" 
                value={profileData.address} 
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>

            {/* Voice Input for Elderly */}
            <div className="border-t pt-4">
              <Button variant="outline" className="w-full gap-2">
                <Mic className="w-4 h-4" />
                आवाज़ से जानकारी दें
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Dosha Analysis */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              दोष विश्लेषण (Dosha Analysis)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Primary Dosha */}
            <div>
              <Label className="text-sm font-medium">मुख्य दोष (Primary Dosha)</Label>
              <div className="mt-2">
                <Badge 
                  className={`${doshaCharacteristics[profileData.primaryDosha as keyof typeof doshaCharacteristics].color} px-4 py-2 text-base`}
                >
                  {doshaCharacteristics[profileData.primaryDosha as keyof typeof doshaCharacteristics].icon}
                  <span className="ml-2">{profileData.primaryDosha}</span>
                </Badge>
              </div>
            </div>

            {/* Secondary Dosha */}
            <div>
              <Label className="text-sm font-medium">द्वितीयक दोष (Secondary Dosha)</Label>
              <div className="mt-2">
                <Badge 
                  variant="outline" 
                  className={`${doshaCharacteristics[profileData.secondaryDosha as keyof typeof doshaCharacteristics].color} px-4 py-2 text-base border-current`}
                >
                  {doshaCharacteristics[profileData.secondaryDosha as keyof typeof doshaCharacteristics].icon}
                  <span className="ml-2">{profileData.secondaryDosha}</span>
                </Badge>
              </div>
            </div>

            {/* Characteristics */}
            <div>
              <Label className="text-sm font-medium">मुख्य गुण (Main Characteristics)</Label>
              <ul className="mt-2 space-y-2">
                {doshaCharacteristics[profileData.primaryDosha as keyof typeof doshaCharacteristics].traitsHindi.map((trait, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    {trait}
                  </li>
                ))}
              </ul>
            </div>

            <Button variant="outline" className="w-full">
              दोष टेस्ट दोबारा लें
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Medical History */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            चिकित्सा इतिहास (Medical History)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {medicalHistory.map((condition, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-medium">{condition.conditionHindi}</h3>
                    <p className="text-sm text-muted-foreground">{condition.condition}</p>
                  </div>
                  <Badge variant={condition.status === 'Active' ? 'destructive' : 'secondary'}>
                    {condition.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">दवा: {condition.medication}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Allergies & Current Treatments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              एलर्जी (Allergies)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {allergies.map((allergy, index) => (
                <Badge key={index} variant="destructive" className="text-sm">
                  {allergy}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-green-600" />
              वर्तमान उपचार (Current Treatments)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentTreatments.map((treatment, index) => (
                <div key={index} className="border rounded-lg p-3">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">{treatment.therapy}</h3>
                    <span className="text-sm text-muted-foreground">{treatment.frequency}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full" 
                      style={{ width: `${treatment.progress}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Progress: {treatment.progress}%</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PatientProfile;