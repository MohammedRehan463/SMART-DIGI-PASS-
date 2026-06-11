import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { Bus, ArrowLeft, Mail, CheckCircle } from 'lucide-react';

interface VerifyRegistrationProps {
  userId: string;
  email: string;
  onVerified: () => void;
  onBackToLogin: () => void;
}

export default function VerifyRegistration({ userId, email, onVerified, onBackToLogin }: VerifyRegistrationProps) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-registration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Verification failed');
      }

      setVerified(true);
      setTimeout(() => {
        onVerified();
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  if (verified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
        <Card className="p-8 bg-white max-w-md w-full">
          <div className="text-center">
            <div className="bg-green-100 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
              <CheckCircle className="size-16 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Email Verified!</h2>
            <p className="text-gray-600 mb-4">
              Your email has been verified successfully.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-blue-800 text-sm">
                Your login credentials have been sent to <strong>{email}</strong>
              </p>
            </div>
            <p className="text-gray-600 text-sm">
              Redirecting to login page...
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button 
          variant="ghost" 
          className="text-white hover:bg-white/10 mb-4"
          onClick={onBackToLogin}
        >
          <ArrowLeft className="size-4 mr-2" />
          Back to Login
        </Button>

        <Card className="p-8 bg-white">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Mail className="size-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">Verify Email</span>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 text-sm">
              We've sent a 6-digit verification code to:
            </p>
            <p className="text-blue-900 font-semibold mt-1">{email}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="otp" className="text-gray-700 font-medium mb-2 block">
                Enter OTP
              </Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="h-11 bg-white border-gray-300 text-center text-2xl tracking-widest"
                maxLength={6}
                required
              />
              <p className="text-xs text-gray-500 mt-2">
                The OTP is valid for 10 minutes
              </p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded text-sm">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium" 
              disabled={loading || otp.length !== 6}
            >
              {loading ? 'Verifying...' : 'Verify Email'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 mb-2">
              Didn't receive the code?
            </p>
            <Button
              type="button"
              variant="ghost"
              className="text-blue-600 hover:bg-blue-50 hover:text-blue-700 font-medium text-sm"
              onClick={() => {
                // TODO: Implement resend OTP
                alert('Resend OTP functionality will be implemented');
              }}
            >
              Resend OTP
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
