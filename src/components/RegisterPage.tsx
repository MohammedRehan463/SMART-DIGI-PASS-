import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bus, User, Mail, Phone, Lock, Shield, BookOpen, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { authAPI, utils } from '../utils/api';

interface RegisterPageProps {
  onRegister: (user: any) => void;
  onBackToHome: () => void;
  onLoginClick: () => void;
  onRequiresVerification?: (userId: string, email: string) => void;
}

export default function RegisterPage({ onRegister, onBackToHome, onLoginClick, onRequiresVerification }: RegisterPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    collegeCode: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    securityQuestion: '',
    securityAnswer: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const result = await authAPI.register({
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        collegeCode: formData.collegeCode,
        password: formData.password,
        role: formData.role,
        securityQuestion: formData.securityQuestion,
        securityAnswer: formData.securityAnswer,
      });

      console.log('Registration result:', result);

      if (result.success) {
        if (formData.role === 'student' && onRequiresVerification && result.userId) {
          // Only students require OTP verification
          onRequiresVerification(result.userId, formData.email);
        } else if (result.user) {
          onRegister(result.user);
        } else {
          // Fallback for other roles
          alert(`${formData.role} registration successful!`);
          onLoginClick();
        }
      } else {
        setError(result.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError(utils.formatError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 my-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Bus className="size-10 text-blue-600" />
              <span className="text-2xl font-bold text-gray-800">Smart Pass</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Account</h1>
            <p className="text-gray-600">Choose your role and register for Smart Pass system</p>
          </div>        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block mb-2 text-sm">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block mb-2 text-sm">Mobile Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                <input
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="+91 1234567890"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">College Code</label>
              <div className="relative">
                <Bus className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.collegeCode}
                  onChange={(e) => setFormData({ ...formData, collegeCode: e.target.value.toUpperCase() })}
                  className="w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="e.g. ABC123"
                  required
                  disabled={loading}
                />
              </div>
              <p className="text-xs text-gray-600 mt-1">Contact your college admin for the official college code</p>
            </div>

          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-5">
            <div className="flex items-start gap-3">
              <BookOpen className="size-6 text-blue-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-sm text-blue-900 mb-1">📚 Student Registration</h3>
                <p className="text-xs text-blue-800">
                  This form is for students only. Officers (Admin/Principal/Depot) must use the{' '}
                  <span className="font-semibold">"Officer Signup"</span> option on the home page.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block mb-2 text-sm">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 focus:outline-none"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full pl-12 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 focus:outline-none"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Shield className="size-4 text-blue-600" />
              Security Question (for password recovery)
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block mb-2 text-sm">Choose a security question</label>
                <select
                  value={formData.securityQuestion}
                  onChange={(e) => setFormData({ ...formData, securityQuestion: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                  disabled={loading}
                >
                  <option value="">Select a question...</option>
                  <option value="What was the name of your first pet?">What was the name of your first pet?</option>
                  <option value="In what city were you born?">In what city were you born?</option>
                  <option value="What is the name of your favorite teacher?">What is the name of your favorite teacher?</option>
                  <option value="What was your childhood nickname?">What was your childhood nickname?</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 text-sm">Your Answer</label>
                <input
                  type="text"
                  value={formData.securityAnswer}
                  onChange={(e) => setFormData({ ...formData, securityAnswer: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter your answer"
                  required
                  disabled={loading}
                />
                <p className="text-xs text-gray-600 mt-1">Remember this answer - you'll need it to recover your password</p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" required disabled={loading} />
            <p className="text-sm text-gray-600">
              I agree to the Terms of Service and Privacy Policy
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-4 px-6 rounded-lg hover:bg-blue-700 active:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg text-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating Account...
              </span>
            ) : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button onClick={onLoginClick} className="text-blue-600 hover:underline font-medium">
              Login here
            </button>
          </p>
        </div>

        <div className="mt-6 text-center">
          <button onClick={onBackToHome} className="text-sm text-gray-600 hover:underline">
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
