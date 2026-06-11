import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { Bus, ArrowLeft, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onLogin: (user: any) => void;
  onBackToHome: () => void;
  onRegisterClick: () => void;
  onForgotPasswordClick?: () => void;
  onRequiresVerification?: (userId: string, email: string) => void;
}

export default function Login({ onLogin, onBackToHome, onRegisterClick, onForgotPasswordClick, onRequiresVerification }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Check if verification is required
        if (data.requiresVerification && onRequiresVerification) {
          onRequiresVerification(data.userId, data.email);
          return;
        }
        throw new Error(data.message || 'Login failed');
      }

      // Store token and user data
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      onLogin(data.user);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button 
          variant="ghost" 
          className="text-white hover:bg-white/10 mb-4"
          onClick={onBackToHome}
        >
          <ArrowLeft className="size-4 mr-2" />
          Back to Home
        </Button>

        <Card className="p-8 bg-white">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Bus className="size-8 text-blue-600" />
            <span className="text-blue-600">Smart Pass Login</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email" className="text-gray-700 font-medium mb-2 block">Email or Mobile Number</Label>
              <Input
                id="email"
                type="text"
                placeholder="Enter your email or mobile"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 bg-white border-gray-300"
                required
              />
            </div>

            <div className="relative">
              <Label htmlFor="password" className="text-gray-700 font-medium mb-2 block">Password</Label>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 bg-white border-gray-300 pr-10"
                required
              />
              <button
                type="button"
                tabIndex={-1}
                className="absolute right-3 top-9 transform -translate-y-1/2 text-gray-400 hover:text-gray-700 focus:outline-none"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          {onForgotPasswordClick && (
            <div className="mt-4 text-center">
              <Button
                type="button"
                variant="ghost"
                onClick={onForgotPasswordClick}
                className="text-blue-600 hover:bg-blue-50 hover:text-blue-700 font-medium"
              >
                Forgot Password?
              </Button>
            </div>
          )}

          {/* Login with OTP removed for all roles */}

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 mb-2">Don't have an account?</p>
            <Button
              type="button"
              variant="outline"
              onClick={onRegisterClick}
              className="border-blue-600 text-blue-600 hover:bg-blue-50 font-medium"
            >
              Register as Student
            </Button>
          </div>

        </Card>
      </div>
    </div>
  );
}
