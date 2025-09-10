import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  CreditCard, Building, Smartphone, CheckCircle, 
  AlertCircle, DollarSign, Calendar, Clock, RefreshCw 
} from "lucide-react";
import { apiService, type User, type Payment, type Appointment } from '../utils/apiService';

interface PaymentSystemProps {
  user: User;
  appointment?: Appointment;
  amount: number;
  onPaymentComplete?: (payment: Payment) => void;
  onPaymentCancel?: () => void;
}

export default function PaymentSystem({ 
  user, 
  appointment, 
  amount, 
  onPaymentComplete, 
  onPaymentCancel 
}: PaymentSystemProps) {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<Payment[]>([]);

  useEffect(() => {
    fetchPaymentHistory();
  }, [user.id]);

  const fetchPaymentHistory = async () => {
    try {
      const history = await apiService.getPatientPayments(user.id, user.access_token);
      setPaymentHistory(history);
    } catch (err) {
      console.error('Error fetching payment history:', err);
    }
  };

  const validatePaymentDetails = () => {
    if (paymentMethod === 'card') {
      if (!cardNumber || !expiryDate || !cvv || !cardName) {
        setError('Please fill in all card details');
        return false;
      }
      if (cardNumber.replace(/\s/g, '').length !== 16) {
        setError('Please enter a valid 16-digit card number');
        return false;
      }
    } else if (paymentMethod === 'upi') {
      if (!upiId) {
        setError('Please enter your UPI ID');
        return false;
      }
      if (!upiId.includes('@')) {
        setError('Please enter a valid UPI ID');
        return false;
      }
    }
    return true;
  };

  const handlePayment = async () => {
    setError(null);
    
    if (!validatePaymentDetails()) {
      return;
    }

    setProcessing(true);
    
    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const paymentData = {
        patient_id: user.id,
        appointment_id: appointment?.id,
        amount: amount,
        payment_method: paymentMethod,
        demo_mode: true // Enable demo mode for successful payment
      };

      const result = await apiService.processPayment(paymentData, user.access_token);
      
      setPayment(result);
      setCompleted(true);
      onPaymentComplete?.(result);
      
      // Refresh payment history
      fetchPaymentHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + (v.length > 2 ? '/' + v.substring(2, 4) : '');
    }
    return v;
  };

  if (completed && payment) {
    return (
      <div className="max-w-lg mx-auto p-6">
        <Card className="shadow-lg border-2 border-primary/20">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl text-primary">Payment Successful!</CardTitle>
            <p className="text-muted-foreground">भुगतान सफल हुआ</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold">₹{amount.toLocaleString('en-IN')}</div>
              <Badge variant="secondary">Paid via {paymentMethod.toUpperCase()}</Badge>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transaction ID</span>
                <span className="font-mono text-sm">{payment.gateway_transaction_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="capitalize">{payment.payment_method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{new Date(payment.created_at).toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="secondary">{payment.status}</Badge>
              </div>
            </div>

            {appointment && (
              <>
                <Separator />
                <div className="space-y-2">
                  <h4 className="font-medium">Appointment Details</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>Therapy: {appointment.therapy_type}</div>
                    <div>Date: {new Date(appointment.date).toLocaleDateString('en-IN')}</div>
                    <div>Time: {appointment.time}</div>
                  </div>
                </div>
              </>
            )}

            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Your appointment has been confirmed. You will receive a confirmation message shortly.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="shadow-lg border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Payment Details
          </CardTitle>
          <p className="text-muted-foreground">भुगतान विवरण</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Payment Summary */}
          <div className="p-4 bg-accent/30 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">Total Amount</span>
              <span className="text-2xl font-bold text-primary">₹{amount.toLocaleString('en-IN')}</span>
            </div>
            {appointment && (
              <div className="text-sm text-muted-foreground">
                <div>Therapy: {appointment.therapy_type}</div>
                <div>Duration: {appointment.duration} minutes</div>
              </div>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Select Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent/30">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer flex-1">
                  <CreditCard className="w-4 h-4" />
                  Credit/Debit Card
                  <span className="text-sm text-muted-foreground">क्रेडिट/डेबिट कार्ड</span>
                </Label>
              </div>
              
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent/30">
                <RadioGroupItem value="upi" id="upi" />
                <Label htmlFor="upi" className="flex items-center gap-2 cursor-pointer flex-1">
                  <Smartphone className="w-4 h-4" />
                  UPI Payment
                  <span className="text-sm text-muted-foreground">UPI भुगतान</span>
                </Label>
              </div>
              
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent/30">
                <RadioGroupItem value="netbanking" id="netbanking" />
                <Label htmlFor="netbanking" className="flex items-center gap-2 cursor-pointer flex-1">
                  <Building className="w-4 h-4" />
                  Net Banking
                  <span className="text-sm text-muted-foreground">नेट बैंकिंग</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Payment Details Form */}
          {paymentMethod === 'card' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  maxLength={19}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                    maxLength={5}
                  />
                </div>
                <div>
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={3}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="cardName">Name on Card</Label>
                <Input
                  id="cardName"
                  placeholder="Cardholder Name"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
              </div>
            </div>
          )}

          {paymentMethod === 'upi' && (
            <div>
              <Label htmlFor="upiId">UPI ID</Label>
              <Input
                id="upiId"
                placeholder="yourname@paytm"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
          )}

          {paymentMethod === 'netbanking' && (
            <div className="p-4 bg-accent/30 rounded-lg text-center">
              <p className="text-muted-foreground">
                You will be redirected to your bank's website to complete the payment.
              </p>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Demo Notice */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Demo Mode:</strong> This is a demonstration. No real payment will be processed. 
              All payments will be automatically marked as successful.
            </AlertDescription>
          </Alert>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              onClick={onPaymentCancel}
              variant="outline"
              className="flex-1"
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePayment}
              className="flex-1 gap-2"
              disabled={processing}
            >
              {processing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay ₹${amount.toLocaleString('en-IN')}`
              )}
            </Button>
          </div>

          {/* Recent Payments */}
          {paymentHistory.length > 0 && (
            <div className="space-y-4">
              <Separator />
              <div>
                <h4 className="font-medium mb-3">Recent Payments</h4>
                <div className="space-y-2">
                  {paymentHistory.slice(0, 3).map((payment) => (
                    <div key={payment.id} className="flex justify-between items-center p-3 bg-accent/30 rounded-lg">
                      <div>
                        <div className="font-medium">₹{payment.amount.toLocaleString('en-IN')}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(payment.created_at).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                      <Badge variant={payment.status === 'completed' ? 'secondary' : 'outline'}>
                        {payment.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}