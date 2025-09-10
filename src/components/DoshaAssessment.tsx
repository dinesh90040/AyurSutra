import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Progress } from "./ui/progress";
import { CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { apiService, type User, type DoshaAssessment } from '../utils/apiService';

interface DoshaAssessmentProps {
  user: User;
  onComplete?: (assessment: DoshaAssessment) => void;
}

const doshaQuestions = [
  {
    id: 1,
    question: "What is your typical body frame?",
    questionHindi: "आपका सामान्य शरीर का ढांचा कैसा है?",
    options: [
      { text: "Thin, light build", textHindi: "पतला, हल्का ढांचा", dosha: "vata" },
      { text: "Medium, athletic build", textHindi: "मध्यम, एथलेटिक ढांचा", dosha: "pitta" },
      { text: "Heavy, solid build", textHindi: "भारी, मजबूत ढांचा", dosha: "kapha" }
    ]
  },
  {
    id: 2,
    question: "How would you describe your skin?",
    questionHindi: "आप अपनी त्वचा का वर्णन कैसे करेंगे?",
    options: [
      { text: "Dry, rough, cool", textHindi: "सूखी, खुरदरी, ठंडी", dosha: "vata" },
      { text: "Warm, soft, sensitive", textHindi: "गर्म, मुलायम, संवेदनशील", dosha: "pitta" },
      { text: "Thick, oily, smooth", textHindi: "मोटी, तैलीय, चिकनी", dosha: "kapha" }
    ]
  },
  {
    id: 3,
    question: "What is your appetite like?",
    questionHindi: "आपकी भूख कैसी है?",
    options: [
      { text: "Variable, sometimes forget to eat", textHindi: "बदलती रहती है, कभी खाना भूल जाते हैं", dosha: "vata" },
      { text: "Strong, regular, get irritable when hungry", textHindi: "तेज़, नियमित, भूखे रहने पर चिड़चिड़ाहट", dosha: "pitta" },
      { text: "Slow but steady", textHindi: "धीमी लेकिन स्थिर", dosha: "kapha" }
    ]
  },
  {
    id: 4,
    question: "How do you handle stress?",
    questionHindi: "आप तनाव को कैसे संभालते हैं?",
    options: [
      { text: "Get anxious and worried easily", textHindi: "आसानी से चिंतित और परेशान हो जाते हैं", dosha: "vata" },
      { text: "Become irritable and angry", textHindi: "चिड़चिड़ाहट और गुस्सा आता है", dosha: "pitta" },
      { text: "Remain calm and steady", textHindi: "शांत और स्थिर रहते हैं", dosha: "kapha" }
    ]
  },
  {
    id: 5,
    question: "What is your sleep pattern like?",
    questionHindi: "आपकी नींद का पैटर्न कैसा है?",
    options: [
      { text: "Light sleeper, wake up easily", textHindi: "हल्की नींद, आसानी से जाग जाते हैं", dosha: "vata" },
      { text: "Sound sleep but moderate duration", textHindi: "गहरी नींद लेकिन कम समय", dosha: "pitta" },
      { text: "Deep, long sleep", textHindi: "गहरी, लंबी नींद", dosha: "kapha" }
    ]
  },
  {
    id: 6,
    question: "How is your decision-making style?",
    questionHindi: "आपकी निर्णय लेने की शैली कैसी है?",
    options: [
      { text: "Quick decisions, often change mind", textHindi: "जल्दी निर्णय, अक्सर मन बदलते हैं", dosha: "vata" },
      { text: "Decisive and determined", textHindi: "निर्णायक और दृढ़संकल्पित", dosha: "pitta" },
      { text: "Slow and deliberate", textHindi: "धीमा और सोच-समझकर", dosha: "kapha" }
    ]
  },
  {
    id: 7,
    question: "What weather do you prefer?",
    questionHindi: "आप किस मौसम को पसंद करते हैं?",
    options: [
      { text: "Warm, humid weather", textHindi: "गर्म, नम मौसम", dosha: "vata" },
      { text: "Cool, dry weather", textHindi: "ठंडा, सूखा मौसम", dosha: "pitta" },
      { text: "Warm, dry weather", textHindi: "गर्म, सूखा मौसम", dosha: "kapha" }
    ]
  },
  {
    id: 8,
    question: "How is your energy level throughout the day?",
    questionHindi: "दिन भर आपकी ऊर्जा का स्तर कैसा रहता है?",
    options: [
      { text: "Comes in bursts, then crashes", textHindi: "तेज़ी से आती है, फिर गिर जाती है", dosha: "vata" },
      { text: "Steady and intense", textHindi: "स्थिर और तीव्र", dosha: "pitta" },
      { text: "Slow to start but steady", textHindi: "शुरुआत में धीमी लेकिन स्थिर", dosha: "kapha" }
    ]
  }
];

export default function DoshaAssessment({ user, onComplete }: DoshaAssessmentProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [assessment, setAssessment] = useState<DoshaAssessment | null>(null);

  const handleAnswerSelect = (questionId: number, option: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  const handleNext = () => {
    if (currentQuestion < doshaQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const assessmentAnswers = Object.entries(answers).map(([questionId, option]) => ({
        question: doshaQuestions[parseInt(questionId) - 1].question,
        answer: option.text,
        dosha: option.dosha,
        weight: 1
      }));

      const result = await apiService.submitDoshaAssessment(
        user.id,
        { answers: assessmentAnswers },
        user.access_token
      );

      setAssessment(result);
      setIsComplete(true);
      onComplete?.(result);
    } catch (error) {
      console.error('Error submitting dosha assessment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = ((currentQuestion + 1) / doshaQuestions.length) * 100;
  const currentQ = doshaQuestions[currentQuestion];
  const hasAnswer = answers[currentQ.id];
  const allAnswered = doshaQuestions.every(q => answers[q.id]);

  if (isComplete && assessment) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card className="shadow-lg border-2 border-primary/20">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Assessment Complete!</CardTitle>
            <p className="text-muted-foreground">आपका दोष मूल्यांकन पूरा हुआ</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-medium mb-2">Your Primary Dosha</h3>
              <div className="text-3xl font-bold text-primary capitalize mb-2">
                {assessment.primary_dosha}
              </div>
              <p className="text-muted-foreground">
                Secondary: <span className="capitalize">{assessment.secondary_dosha}</span>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-accent/30 rounded-lg">
                <div className="font-medium">Vata</div>
                <div className="text-2xl font-bold text-primary">
                  {assessment.scores.vata}
                </div>
              </div>
              <div className="p-4 bg-accent/30 rounded-lg">
                <div className="font-medium">Pitta</div>
                <div className="text-2xl font-bold text-primary">
                  {assessment.scores.pitta}
                </div>
              </div>
              <div className="p-4 bg-accent/30 rounded-lg">
                <div className="font-medium">Kapha</div>
                <div className="text-2xl font-bold text-primary">
                  {assessment.scores.kapha}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Recommended Diet</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {assessment.recommendations.primary.diet.map((item, index) => (
                    <li key={index}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium mb-2">Lifestyle Recommendations</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {assessment.recommendations.primary.lifestyle.map((item, index) => (
                    <li key={index}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium mb-2">Suitable Therapies</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {assessment.recommendations.primary.therapies.map((item, index) => (
                    <li key={index}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="shadow-lg border-2 border-primary/20">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <CardTitle>Dosha Assessment</CardTitle>
            <div className="text-sm text-muted-foreground">
              {currentQuestion + 1} of {doshaQuestions.length}
            </div>
          </div>
          <Progress value={progress} className="w-full" />
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium">{currentQ.question}</h3>
            <p className="text-sm text-muted-foreground">{currentQ.questionHindi}</p>
            
            <RadioGroup
              value={answers[currentQ.id]?.text || ''}
              onValueChange={(value) => {
                const option = currentQ.options.find(opt => opt.text === value);
                if (option) {
                  handleAnswerSelect(currentQ.id, option);
                }
              }}
              className="space-y-3"
            >
              {currentQ.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent/30">
                  <RadioGroupItem value={option.text} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    <div>{option.text}</div>
                    <div className="text-sm text-muted-foreground">{option.textHindi}</div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            {currentQuestion === doshaQuestions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={!allAnswered || isSubmitting}
                className="gap-2"
              >
                {isSubmitting ? 'Submitting...' : 'Complete Assessment'}
                <CheckCircle className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={!hasAnswer}
                className="gap-2"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}