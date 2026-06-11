import { useState } from 'react';
import { CreditCard, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';

interface StudentPaymentProps {
  application: any;
  onPaymentComplete: () => void;
}

export default function StudentPayment({ application, onPaymentComplete }: StudentPaymentProps) {
  const [processing, setProcessing] = useState(false);

  if (!application) {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Payment</h2>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <p className="text-lg text-yellow-800">No application found.</p>
        </div>
      </div>
    );
  }

  if (!application.payment?.required) {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Payment</h2>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-lg text-blue-800">Payment not yet requested by Depot Officer.</p>
        </div>
      </div>
    );
  }

  if (application.payment.status === 'paid') {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Payment</h2>
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="size-8 text-green-600" />
            <div>
              <h3 className="text-xl text-green-800">Payment Completed</h3>
              <p className="text-green-700">Your payment has been verified successfully</p>
            </div>
          </div>
          <div className="mt-4 p-4 bg-white rounded-lg">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Amount Paid</p>
                <p className="text-lg">₹{application.payment.amount}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Payment ID</p>
                <p className="text-lg">{application.payment.paymentId}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handlePayment = async () => {
    setProcessing(true);

    try {
      const token = localStorage.getItem('token');
      
      console.log('Payment amount from application:', application.payment.amount);
      
      // Step 1: Create Razorpay order
      const orderResponse = await fetch('http://localhost:5000/api/student/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          applicationId: application._id,
          amount: application.payment.amount
        })
      });

      const orderData = await orderResponse.json();
      console.log('Order data received:', orderData);

      if (!orderResponse.ok) {
        throw new Error(orderData.message || 'Failed to create payment order');
      }

      // Step 2: Open Razorpay payment modal
      const options = {
        key: orderData.order.keyId || 'rzp_test_YOUR_KEY_ID', // Use key from backend
        amount: orderData.order.amount * 100, // Convert to paise
        currency: 'INR',
        name: 'Smart Pass System',
        description: `Bus Pass - ${application.passType}`,
        order_id: orderData.order.orderId,
        handler: async function (response: any) {
          try {
            // Step 3: Verify payment on backend
            const verifyResponse = await fetch('http://localhost:5000/api/student/payment/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                applicationId: application._id
              })
            });

            const verifyData = await verifyResponse.json();

            if (verifyData.success) {
              alert('Payment successful! Your pass will be generated soon.');
              onPaymentComplete();
            } else {
              throw new Error(verifyData.message || 'Payment verification failed');
            }
          } catch (error: any) {
            alert(error.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: application.personalDetails.fullName,
          email: application.personalDetails.email,
          contact: application.personalDetails.mobile
        },
        theme: {
          color: '#3B82F6'
        }
      };

      // @ts-ignore
      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response: any) {
        alert('Payment failed: ' + response.error.description);
      });
      razorpay.open();

    } catch (error: any) {
      alert(error.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl mb-6">Payment</h2>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-xl mb-4">Application Details</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Application ID</p>
            <p className="text-lg">{application.applicationId}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Pass Type</p>
            <p className="text-lg capitalize">{application.passType}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Route</p>
            <p className="text-lg">{application.route.from} → {application.route.to}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Route Number</p>
            <p className="text-lg">{application.route.routeNumber}</p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-blue-500 text-white p-4 rounded-full">
            <CreditCard className="size-8" />
          </div>
          <div>
            <h3 className="text-2xl">Payment Required</h3>
            <p className="text-gray-700">Complete payment to proceed with pass generation</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-lg">Pass Fee ({application.passType})</span>
            <span className="text-2xl">₹{application.payment.amount}</span>
          </div>
          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xl">Total Amount</span>
              <span className="text-3xl text-blue-600">₹{application.payment.amount}</span>
            </div>
          </div>
        </div>

        <Button
          onClick={handlePayment}
          disabled={processing}
          size="lg"
          className="w-full"
        >
          {processing ? 'Processing...' : 'Pay Now with Razorpay'}
        </Button>

        <p className="text-sm text-gray-600 text-center mt-4">
          Secure payment powered by Razorpay
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mt-6">
        <h3 className="text-lg mb-3">Payment Information</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>• Payment is required to generate your bus pass</li>
          <li>• Once payment is verified, depot officer will generate your pass</li>
          <li>• You will be notified when your pass is ready to download</li>
          <li>• Keep your payment ID for reference</li>
        </ul>
      </div>
    </div>
  );
}
