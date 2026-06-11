import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { CreditCard, CheckCircle } from 'lucide-react';

interface PaymentPageProps {
  application: any;
  onPaymentComplete: () => void;
}

// Mock Razorpay integration
declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentPage({ application, onPaymentComplete }: PaymentPageProps) {
  const [processing, setProcessing] = useState(false);

  const handlePayment = () => {
    setProcessing(true);

    // In a real application, you would integrate with Razorpay here
    // For demo purposes, we'll simulate payment after 2 seconds
    setTimeout(() => {
      // Update application status
      const applications = JSON.parse(localStorage.getItem('applications') || '[]');
      const appIndex = applications.findIndex((app: any) => app.applicationId === application.applicationId);
      
      if (appIndex >= 0) {
        applications[appIndex].payment.status = 'paid';
        applications[appIndex].payment.paymentId = `PAY${Date.now()}`;
        applications[appIndex].status = 'paid';
        applications[appIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('applications', JSON.stringify(applications));
      }

      setProcessing(false);
      onPaymentComplete();
    }, 2000);

    /* 
    Real Razorpay Integration:
    
    const options = {
      key: "YOUR_RAZORPAY_KEY_ID",
      amount: application.payment.amount * 100, // Amount in paise
      currency: "INR",
      name: "Smart Pass System",
      description: `Bus Pass - ${application.passType}`,
      order_id: application.payment.orderId, // Order ID from backend
      handler: function (response) {
        // Send payment details to backend for verification
        // Backend will verify using Razorpay webhook
        fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
            applicationId: application.applicationId
          })
        })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            onPaymentComplete();
          }
        });
      },
      prefill: {
        name: application.personalDetails.fullName,
        email: application.personalDetails.email,
        contact: application.personalDetails.mobile
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
    */
  };

  const getPassAmount = () => {
    switch (application.passType) {
      case 'monthly': return 500;
      case 'quarterly': return 1400;
      case 'yearly': return 5000;
      default: return application.payment.amount;
    }
  };

  if (application.payment.status === 'paid') {
    return (
      <Card className="p-8">
        <div className="text-center">
          <div className="bg-green-100 rounded-full p-4 inline-block mb-4">
            <CheckCircle className="size-16 text-green-600" />
          </div>
          <h2 className="text-gray-900 mb-2">Payment Successful</h2>
          <p className="text-gray-600 mb-6">
            Your payment has been received and verified.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 max-w-md mx-auto">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Payment ID:</span>
              <span className="font-mono text-sm">{application.payment.paymentId}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Amount Paid:</span>
              <span className="text-gray-900">₹{application.payment.amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="text-green-600">Completed</span>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-6">
            Your pass will be generated shortly. Check the Status tab for updates.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-8">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-gray-900 mb-6">Complete Payment</h2>

        {/* Application Summary */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-gray-900 mb-4">Application Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Application ID:</span>
              <span className="font-mono text-sm">{application.applicationId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Student Name:</span>
              <span className="text-gray-900">{application.personalDetails.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">College:</span>
              <span className="text-gray-900">{application.collegeDetails.collegeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Route:</span>
              <span className="text-gray-900">
                {application.route.from} → {application.route.to}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pass Type:</span>
              <span className="text-gray-900 capitalize">{application.passType}</span>
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h3 className="text-blue-900 mb-4">Payment Details</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-blue-700">Pass Fee:</span>
              <span className="text-blue-900">₹{getPassAmount()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-700">Processing Fee:</span>
              <span className="text-blue-900">₹0</span>
            </div>
            <div className="border-t border-blue-200 pt-3 flex justify-between">
              <span className="text-blue-900">Total Amount:</span>
              <span className="text-blue-900">₹{getPassAmount()}</span>
            </div>
          </div>
        </div>

        {/* Payment Button */}
        <Button 
          size="lg" 
          className="w-full" 
          onClick={handlePayment}
          disabled={processing}
        >
          <CreditCard className="size-5 mr-2" />
          {processing ? 'Processing...' : `Pay ₹${getPassAmount()}`}
        </Button>

        <p className="text-sm text-gray-500 text-center mt-4">
          You will be redirected to Razorpay secure payment gateway
        </p>

        {/* Note */}
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> This is a demo payment page. In production, this will integrate with Razorpay payment gateway for secure transactions.
          </p>
        </div>
      </div>
    </Card>
  );
}
