import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { Building2, ArrowLeft, CheckCircle } from 'lucide-react';

interface CollegeRegistrationFormProps {
  onBack: () => void;
}

export default function CollegeRegistrationForm({ onBack }: CollegeRegistrationFormProps) {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [formData, setFormData] = useState({
    // College Information
    collegeName: '',
    collegeCode: '',
    registrationNumber: '',
    establishedYear: '',
    affiliatedUniversity: '',
    website: '',
    // Address
    street: '',
    city: '',
    state: '',
    pincode: '',
    // Contact
    contactEmail: '',
    contactPhone: '',
    principalName: '',
    // Admin Information
    adminName: '',
    adminEmail: '',
    adminMobile: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/registration/college', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          collegeName: formData.collegeName,
          collegeCode: formData.collegeCode,
          registrationNumber: formData.registrationNumber,
          establishedYear: parseInt(formData.establishedYear),
          affiliatedUniversity: formData.affiliatedUniversity,
          website: formData.website,
          address: {
            street: formData.street,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode
          },
          contactEmail: formData.contactEmail,
          contactPhone: formData.contactPhone,
          principalName: formData.principalName,
          adminName: formData.adminName,
          adminEmail: formData.adminEmail,
          adminMobile: formData.adminMobile
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
        <Card className="p-8 max-w-2xl w-full">
          <div className="text-center">
            <div className="bg-green-100 rounded-full p-6 inline-block mb-6">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Registration Submitted Successfully!
            </h2>
            <p className="text-gray-600 mb-6 text-lg">
              Thank you for registering your college with Smart Pass System.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-semibold text-blue-900 mb-3">📋 What happens next?</h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">1.</span>
                  <span>Our Master College Admin will review your submitted documents</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">2.</span>
                  <span>Verification process typically takes up to 24 hours</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">3.</span>
                  <span>Once approved, you'll receive login credentials via email at <strong>{formData.adminEmail}</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">4.</span>
                  <span>Use those credentials to login and manage your college's bus pass system</span>
                </li>
              </ul>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>⏰ Please wait patiently.</strong> You will be notified via email once your registration is verified and approved.
              </p>
            </div>
            <Button onClick={onBack} className="w-full">
              Back to Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-600 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <Button 
          variant="ghost" 
          className="text-white hover:bg-white/10 mb-4"
          onClick={onBack}
        >
          <ArrowLeft className="size-4 mr-2" />
          Back to Home
        </Button>

        <Card className="p-8 bg-white">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Building2 className="size-8 text-blue-600" />
            <span className="text-blue-600 text-2xl font-bold">College Registration</span>
          </div>

          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>📝 Important:</strong> Please fill all details accurately. Our verification team will review your information and contact you via email within 24 hours.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* College Information */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">College Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="collegeName">College Name *</Label>
                  <Input
                    id="collegeName"
                    type="text"
                    placeholder="Enter college name"
                    value={formData.collegeName}
                    onChange={(e) => handleChange('collegeName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="collegeCode">College Code *</Label>
                  <Input
                    id="collegeCode"
                    type="text"
                    placeholder="e.g., MJC001"
                    value={formData.collegeCode}
                    onChange={(e) => handleChange('collegeCode', e.target.value.toUpperCase())}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="registrationNumber">Registration Number *</Label>
                  <Input
                    id="registrationNumber"
                    type="text"
                    placeholder="Government registration number"
                    value={formData.registrationNumber}
                    onChange={(e) => handleChange('registrationNumber', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="establishedYear">Established Year *</Label>
                  <Input
                    id="establishedYear"
                    type="number"
                    placeholder="e.g., 1990"
                    value={formData.establishedYear}
                    onChange={(e) => handleChange('establishedYear', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="affiliatedUniversity">Affiliated University *</Label>
                  <Input
                    id="affiliatedUniversity"
                    type="text"
                    placeholder="University name"
                    value={formData.affiliatedUniversity}
                    onChange={(e) => handleChange('affiliatedUniversity', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="website">Website (Optional)</Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://www.example.com"
                    value={formData.website}
                    onChange={(e) => handleChange('website', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="principalName">Principal Name *</Label>
                  <Input
                    id="principalName"
                    type="text"
                    placeholder="Current principal name"
                    value={formData.principalName}
                    onChange={(e) => handleChange('principalName', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">College Address</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="street">Street Address *</Label>
                  <Input
                    id="street"
                    type="text"
                    placeholder="Street address"
                    value={formData.street}
                    onChange={(e) => handleChange('street', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    type="text"
                    placeholder="City"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    type="text"
                    placeholder="State"
                    value={formData.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="pincode">Pincode *</Label>
                  <Input
                    id="pincode"
                    type="text"
                    placeholder="6-digit pincode"
                    value={formData.pincode}
                    onChange={(e) => handleChange('pincode', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contactEmail">College Email *</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="college@example.com"
                    value={formData.contactEmail}
                    onChange={(e) => handleChange('contactEmail', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">College Phone *</Label>
                  <Input
                    id="contactPhone"
                    type="tel"
                    placeholder="Contact number"
                    value={formData.contactPhone}
                    onChange={(e) => handleChange('contactPhone', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Admin Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">College Admin Details</h3>
              <p className="text-sm text-gray-600 mb-4">This person will receive login credentials to manage the college's bus pass system</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="adminName">Admin Name *</Label>
                  <Input
                    id="adminName"
                    type="text"
                    placeholder="Full name"
                    value={formData.adminName}
                    onChange={(e) => handleChange('adminName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="adminEmail">Admin Email *</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    placeholder="admin@example.com"
                    value={formData.adminEmail}
                    onChange={(e) => handleChange('adminEmail', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="adminMobile">Admin Mobile *</Label>
                  <Input
                    id="adminMobile"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={formData.adminMobile}
                    onChange={(e) => handleChange('adminMobile', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 py-6 text-lg font-semibold" disabled={loading}>
              {loading ? 'Submitting Registration...' : 'Submit Registration'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
