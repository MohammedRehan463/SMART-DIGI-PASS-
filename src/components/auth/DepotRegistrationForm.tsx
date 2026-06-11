import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { Bus, ArrowLeft, CheckCircle } from 'lucide-react';

interface DepotRegistrationFormProps {
  onBack: () => void;
}

export default function DepotRegistrationForm({ onBack }: DepotRegistrationFormProps) {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [formData, setFormData] = useState({
    // Depot Information
    depotName: '',
    depotCode: '',
    registrationNumber: '',
    transportAuthority: '',
    region: '',
    // Address
    street: '',
    city: '',
    state: '',
    pincode: '',
    // Contact
    contactEmail: '',
    contactPhone: '',
    // Officer Information
    officerName: '',
    officerEmail: '',
    officerMobile: '',
    officerDesignation: '',
    officerEmployeeId: ''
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
      const response = await fetch('http://localhost:5000/api/registration/depot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          depotName: formData.depotName,
          depotCode: formData.depotCode,
          registrationNumber: formData.registrationNumber,
          transportAuthority: formData.transportAuthority,
          region: formData.region,
          address: {
            street: formData.street,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode
          },
          contactEmail: formData.contactEmail,
          contactPhone: formData.contactPhone,
          officerName: formData.officerName,
          officerEmail: formData.officerEmail,
          officerMobile: formData.officerMobile,
          officerDesignation: formData.officerDesignation,
          officerEmployeeId: formData.officerEmployeeId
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
      <div className="min-h-screen bg-green-600 flex items-center justify-center p-4">
        <Card className="p-8 max-w-2xl w-full bg-white">
          <div className="text-center">
            <div className="bg-green-100 rounded-full p-6 inline-block mb-6">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Registration Submitted Successfully!
            </h2>
            <p className="text-gray-600 mb-6 text-lg">
              Thank you for registering your depot with Smart Pass System.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-semibold text-green-900 mb-3">📋 What happens next?</h3>
              <ul className="space-y-2 text-sm text-green-800">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">1.</span>
                  <span>Our Master Depot Admin will review your submitted documents</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">2.</span>
                  <span>Verification process typically takes up to 24 hours</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">3.</span>
                  <span>Once approved, you'll receive login credentials via email at <strong>{formData.officerEmail}</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">4.</span>
                  <span>Use those credentials to login and manage bus pass issuance</span>
                </li>
              </ul>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>⏰ Please wait patiently.</strong> You will be notified via email once your registration is verified and approved.
              </p>
            </div>
            <Button onClick={onBack} className="w-full bg-green-600 hover:bg-green-700">
              Back to Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-600 flex items-center justify-center p-4">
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
            <Bus className="size-8 text-green-600" />
            <span className="text-green-600 text-2xl font-bold">Depot Registration</span>
          </div>

          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800">
              <strong>📝 Important:</strong> Please fill all details accurately. Our verification team will review your information and contact you via email within 24 hours.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Depot Information */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Depot Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="depotName">Depot Name *</Label>
                  <Input
                    id="depotName"
                    type="text"
                    placeholder="Enter depot name"
                    value={formData.depotName}
                    onChange={(e) => handleChange('depotName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="depotCode">Depot Code *</Label>
                  <Input
                    id="depotCode"
                    type="text"
                    placeholder="e.g., KSRTC-BLR-001"
                    value={formData.depotCode}
                    onChange={(e) => handleChange('depotCode', e.target.value.toUpperCase())}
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
                  <Label htmlFor="transportAuthority">Transport Authority *</Label>
                  <Input
                    id="transportAuthority"
                    type="text"
                    placeholder="e.g., KSRTC, BMTC"
                    value={formData.transportAuthority}
                    onChange={(e) => handleChange('transportAuthority', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="region">Region/District *</Label>
                  <Input
                    id="region"
                    type="text"
                    placeholder="Service region"
                    value={formData.region}
                    onChange={(e) => handleChange('region', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Depot Address</h3>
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
                  <Label htmlFor="contactEmail">Depot Email *</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="depot@example.com"
                    value={formData.contactEmail}
                    onChange={(e) => handleChange('contactEmail', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Depot Phone *</Label>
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

            {/* Officer Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Depot Officer Details</h3>
              <p className="text-sm text-gray-600 mb-4">This person will receive login credentials to manage bus pass issuance</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="officerName">Officer Name *</Label>
                  <Input
                    id="officerName"
                    type="text"
                    placeholder="Full name"
                    value={formData.officerName}
                    onChange={(e) => handleChange('officerName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="officerEmail">Officer Email *</Label>
                  <Input
                    id="officerEmail"
                    type="email"
                    placeholder="officer@example.com"
                    value={formData.officerEmail}
                    onChange={(e) => handleChange('officerEmail', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="officerMobile">Officer Mobile *</Label>
                  <Input
                    id="officerMobile"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={formData.officerMobile}
                    onChange={(e) => handleChange('officerMobile', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="officerDesignation">Designation *</Label>
                  <Input
                    id="officerDesignation"
                    type="text"
                    placeholder="e.g., Depot Manager"
                    value={formData.officerDesignation}
                    onChange={(e) => handleChange('officerDesignation', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="officerEmployeeId">Employee ID *</Label>
                  <Input
                    id="officerEmployeeId"
                    type="text"
                    placeholder="Government employee ID"
                    value={formData.officerEmployeeId}
                    onChange={(e) => handleChange('officerEmployeeId', e.target.value)}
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

            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 py-6 text-lg font-semibold" disabled={loading}>
              {loading ? 'Submitting Registration...' : 'Submit Registration'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
