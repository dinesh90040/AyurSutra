import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Clock, 
  User, 
  Calendar, 
  Info,
  Star,
  Volume2,
  Heart,
  Droplets,
  Wind,
  Flame
} from "lucide-react";

interface TherapyCatalogProps {
  user?: any;
}

const TherapyCatalog: React.FC<TherapyCatalogProps> = ({ user }) => {
  const therapies = [
    {
      id: 1,
      name: 'Abhyanga',
      nameHindi: 'अभ्यंग',
      description: 'Full body oil massage with warm herbal oils',
      descriptionHindi: 'गर्म हर्बल तेलों के साथ पूरे शरीर की मालिश',
      duration: '60-90 minutes',
      suitableDosha: ['Vata', 'Pitta'],
      benefits: ['Improves circulation', 'Reduces stress', 'Nourishes skin'],
      benefitsHindi: ['रक्त प्रवाह में सुधार', 'तनाव कम करता है', 'त्वचा को पोषण देता है'],
      price: '₹2,500',
      rating: 4.8,
      category: 'Massage Therapy'
    },
    {
      id: 2,
      name: 'Shirodhara',
      nameHindi: 'शिरोधारा',
      description: 'Continuous pouring of warm oil on forehead',
      descriptionHindi: 'माथे पर गर्म तेल की निरंतर धारा',
      duration: '45-60 minutes',
      suitableDosha: ['Vata', 'Pitta'],
      benefits: ['Calms mind', 'Improves sleep', 'Reduces anxiety'],
      benefitsHindi: ['मन को शांत करता है', 'नींद में सुधार', 'चिंता कम करता है'],
      price: '₹3,500',
      rating: 4.9,
      category: 'Head Therapy'
    },
    {
      id: 3,
      name: 'Panchakarma',
      nameHindi: 'पंचकर्म',
      description: 'Complete detoxification and rejuvenation program',
      descriptionHindi: 'संपूर्ण विषहरण और कायाकल्प कार्यक्रम',
      duration: '7-21 days',
      suitableDosha: ['All Doshas'],
      benefits: ['Deep detox', 'Rejuvenation', 'Disease prevention'],
      benefitsHindi: ['गहरा विषहरण', 'कायाकल्प', 'रोग निवारण'],
      price: '₹25,000',
      rating: 5.0,
      category: 'Complete Treatment'
    },
    {
      id: 4,
      name: 'Nasya',
      nameHindi: 'नस्य',
      description: 'Nasal administration of medicated oils',
      descriptionHindi: 'नाक के द्वारा औषधीय तेलों का प्रयोग',
      duration: '30-45 minutes',
      suitableDosha: ['Kapha', 'Vata'],
      benefits: ['Clear sinuses', 'Improve breathing', 'Mental clarity'],
      benefitsHindi: ['साइनस साफ करना', 'सांस में सुधार', 'मानसिक स्पष्टता'],
      price: '₹1,800',
      rating: 4.7,
      category: 'Nasal Therapy'
    },
    {
      id: 5,
      name: 'Basti',
      nameHindi: 'बस्ति',
      description: 'Medicated enema therapy for colon cleansing',
      descriptionHindi: 'बृहदान्त्र की सफाई के लिए औषधीय एनीमा',
      duration: '60-90 minutes',
      suitableDosha: ['Vata'],
      benefits: ['Colon detox', 'Nervous system', 'Joint health'],
      benefitsHindi: ['बृहदान्त्र विषहरण', 'नर्वस सिस्टम', 'जोड़ों का स्वास्थ्य'],
      price: '₹4,000',
      rating: 4.6,
      category: 'Colon Therapy'
    },
    {
      id: 6,
      name: 'Raktamokshana',
      nameHindi: 'रक्तमोक्षण',
      description: 'Blood purification therapy using leeches',
      descriptionHindi: 'जोंकों का उपयोग करके रक्त शुद्धीकरण',
      duration: '45-60 minutes',
      suitableDosha: ['Pitta'],
      benefits: ['Blood purification', 'Skin diseases', 'Reduce inflammation'],
      benefitsHindi: ['रक्त शुद्धीकरण', 'त्वचा रोग', 'सूजन कम करना'],
      price: '₹5,500',
      rating: 4.5,
      category: 'Blood Therapy'
    }
  ];

  const getDoshaIcon = (dosha: string) => {
    switch (dosha) {
      case 'Vata': return <Wind className="w-4 h-4" />;
      case 'Pitta': return <Flame className="w-4 h-4" />;
      case 'Kapha': return <Droplets className="w-4 h-4" />;
      default: return <Heart className="w-4 h-4" />;
    }
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha) {
      case 'Vata': return 'bg-blue-100 text-blue-700';
      case 'Pitta': return 'bg-red-100 text-red-700';
      case 'Kapha': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 via-accent/20 to-secondary/30 rounded-2xl p-6">
        <h1 className="text-2xl font-medium text-foreground mb-2">Therapy Catalog</h1>
        <p className="text-muted-foreground">पारंपरिक पंचकर्म चिकित्साएं - Traditional Panchakarma Treatments</p>
      </div>

      {/* Voice Assistance */}
      <Card className="shadow-sm border-2 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Volume2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">आवाज़ में सुनें</h3>
                <p className="text-sm text-muted-foreground">Listen to therapy descriptions</p>
              </div>
            </div>
            <Button variant="outline">
              <Volume2 className="w-4 h-4 mr-2" />
              सुनना शुरू करें
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Therapy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {therapies.map((therapy) => (
          <Card key={therapy.id} className="shadow-sm hover:shadow-md transition-shadow duration-200 border border-primary/10">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <CardTitle className="text-lg">{therapy.name}</CardTitle>
                  <p className="text-primary font-medium">{therapy.nameHindi}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{therapy.rating}</span>
                </div>
              </div>
              <Badge variant="secondary" className="w-fit">
                {therapy.category}
              </Badge>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Description */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">{therapy.description}</p>
                <p className="text-sm text-foreground">{therapy.descriptionHindi}</p>
              </div>

              {/* Duration and Price */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  {therapy.duration}
                </div>
                <div className="text-lg font-medium text-primary">{therapy.price}</div>
              </div>

              {/* Suitable Dosha */}
              <div>
                <p className="text-sm font-medium mb-2">Suitable for Dosha:</p>
                <div className="flex gap-2">
                  {therapy.suitableDosha.map((dosha) => (
                    <Badge 
                      key={dosha} 
                      variant="outline" 
                      className={`${getDoshaColor(dosha)} border-current`}
                    >
                      {getDoshaIcon(dosha)}
                      <span className="ml-1">{dosha}</span>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Benefits */}
              <div>
                <p className="text-sm font-medium mb-2">Benefits:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {therapy.benefits.slice(0, 2).map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button className="flex-1">
                  <Calendar className="w-4 h-4 mr-2" />
                  Book Now
                </Button>
                <Button variant="outline" size="icon">
                  <Info className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Volume2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Footer Note */}
      <Card className="shadow-sm bg-accent/20">
        <CardContent className="p-6">
          <div className="text-center">
            <h3 className="font-medium mb-2">🌿 आयुर्वेदिक सलाह</h3>
            <p className="text-muted-foreground">
              सभी चिकित्साएं व्यक्तिगत दोष प्रकृति के अनुसार निर्धारित की जाती हैं। 
              कृपया अपने आयुर्वेदिक चिकित्सक से सलाह लें।
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TherapyCatalog;