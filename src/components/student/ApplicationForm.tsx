import { useState } from 'react';
import { Upload, FileText, User, Calendar, School, Bus } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface ApplicationFormProps {
  onSubmit: () => void;
  onCancel: () => void;
}

interface FormData {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  email: string;
  mobile: string;
  collegeName: string;
  courseYear: string;
  studentId: string;
  routeFrom: string;
  routeTo: string;
  passType: string;
}

interface Documents {
  application: File | null;
  idCard: File | null;
  bonafide: File | null;
}

interface Previews {
  application: string;
  idCard: string;
  bonafide: string;
}

export default function ApplicationForm({ onSubmit, onCancel }: ApplicationFormProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    email: '',
    mobile: '',
    collegeName: '',
    courseYear: '',
    studentId: '',
    routeFrom: '',
    routeTo: '',
    passType: 'monthly'
  });

  const [documents, setDocuments] = useState<Documents>({
    application: null,
    idCard: null,
    bonafide: null
  });

  const [previews, setPreviews] = useState<Previews>({
    application: '',
    idCard: '',
    bonafide: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, docType: keyof Documents) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 30 * 1024 * 1024) {
      setError(`${docType} file size should be less than 30MB`);
      return;
    }

    // Allow PDF for all document types (including application)
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];

    if (!validTypes.includes(file.type)) {
      setError(`Invalid file type for ${docType}`);
      return;
    }

    setError('');
    setDocuments(prev => ({ ...prev, [docType]: file }));

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [docType]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    } else {
      setPreviews(prev => ({ ...prev, [docType]: 'PDF_FILE' }));
    }
  };

  const validateStep1 = () => {
    if (!formData.fullName || !formData.dateOfBirth || !formData.gender || !formData.address || !formData.email || !formData.mobile) {
      setError('Please fill all personal details');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.collegeName || !formData.courseYear || !formData.studentId) {
      setError('Please fill all college details');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!formData.routeFrom || !formData.routeTo || !formData.passType) {
      setError('Please fill all route and pass type details');
      return false;
    }
    return true;
  };

  const validateStep4 = () => {
    if (!documents.application || !documents.idCard || !documents.bonafide) {
      setError('Please upload all required documents');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setError('');
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;
    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep4()) return;

    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('fullName', formData.fullName);
      formDataToSend.append('dateOfBirth', formData.dateOfBirth);
      formDataToSend.append('gender', formData.gender);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('mobile', formData.mobile);
      formDataToSend.append('collegeName', formData.collegeName);
      formDataToSend.append('courseYear', formData.courseYear);
      formDataToSend.append('studentId', formData.studentId);
      formDataToSend.append('routeFrom', formData.routeFrom);
      formDataToSend.append('routeTo', formData.routeTo);
      formDataToSend.append('passType', formData.passType);

      // Use correct field names for backend
      if (documents.application) formDataToSend.append('application', documents.application);
      if (documents.idCard) formDataToSend.append('idCard', documents.idCard);
      if (documents.bonafide) formDataToSend.append('bonafide', documents.bonafide);

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/student/apply', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      });

      // Always send Authorization header for GET requests to /api/student/application
      // Example usage elsewhere in your app:
      // const getApp = await fetch('http://localhost:5000/api/student/application', {
      //   method: 'GET',
      //   headers: {
      //     'Authorization': `Bearer ${token}`
      //   }
      // });

      const data = await response.json();

      if (data.success) {
        alert('Application submitted successfully!');
        onSubmit();
      } else {
        setError(data.message || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Submit error:', error);
      setError('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Bus Pass Application</h1>
          <p className="text-gray-600">Complete all steps to apply for your bus pass</p>
          
          <div className="mt-6 flex items-center justify-between">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  s < step ? 'bg-green-500 text-white' :
                  s === step ? 'bg-blue-600 text-white' :
                  'bg-gray-200 text-gray-500'
                }`}>
                  {s < step ? '✓' : s}
                </div>
                {s < 4 && (
                  <div className={`w-16 md:w-24 h-1 ${
                    s < step ? 'bg-green-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-4 flex justify-between text-xs md:text-sm text-gray-600">
            <span>Personal</span>
            <span>College</span>
            <span>Route</span>
            <span>Documents</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <User className="size-5 text-blue-600" />
              Personal Details
            </h2>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block mb-2 text-sm font-medium">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">Gender *</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">Address *</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                rows={3}
                placeholder="Enter your complete address"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block mb-2 text-sm font-medium">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="your@email.com"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">Mobile Number *</label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="+91 1234567890"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <School className="size-5 text-blue-600" />
              College Details
            </h2>

            <div>
              <label className="block mb-2 text-sm font-medium">College Name *</label>
              <input
                type="text"
                name="collegeName"
                value={formData.collegeName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="ABC College"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block mb-2 text-sm font-medium">Course & Year *</label>
                <input
                  type="text"
                  name="courseYear"
                  value={formData.courseYear}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="B.Tech 2nd Year"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  <strong>Note:</strong> Enter year in this format: <span className="font-mono">1st Year</span>, <span className="font-mono">2nd Year</span>, <span className="font-mono">3rd Year</span>, or <span className="font-mono">4th Year</span> (e.g., <span className="font-mono">B.Tech 2nd Year</span>).
                </p>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">Student ID *</label>
                <input
                  type="text"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="STU123456"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Bus className="size-5 text-blue-600" />
              Route & Pass Type
            </h2>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block mb-2 text-sm font-medium">From (Starting Point) *</label>
                <input
                  type="text"
                  name="routeFrom"
                  value={formData.routeFrom}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Your Location"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">To (Destination) *</label>
                <input
                  type="text"
                  name="routeTo"
                  value={formData.routeTo}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="College/Destination"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block mb-3 text-sm font-medium">Pass Type *</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, passType: 'monthly' }))}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    formData.passType === 'monthly'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-400'
                  }`}
                >
                  <Calendar className="size-6 mx-auto mb-2 text-blue-600" />
                  <div className="font-semibold">Monthly</div>
                  <div className="text-sm text-gray-600">30 Days</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, passType: 'quarterly' }))}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    formData.passType === 'quarterly'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-400'
                  }`}
                >
                  <Calendar className="size-6 mx-auto mb-2 text-blue-600" />
                  <div className="font-semibold">Quarterly</div>
                  <div className="text-sm text-gray-600">90 Days</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Upload className="size-5 text-blue-600" />
              Upload Documents
            </h2>

            <div className="border-2 border-dashed rounded-lg p-6">
              <label className="block mb-3 text-sm font-medium">Application (Photo) *</label>
              <div className="flex flex-col md:flex-row gap-4 items-start">
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={(e) => handleFileChange(e, 'application')}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
                />
                {previews.application && (
                  <img src={previews.application} alt="Application preview" className="w-24 h-24 object-cover rounded-lg border" />
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">JPG, PNG (Max 30MB)</p>
            </div>

            <div className="border-2 border-dashed rounded-lg p-6">
              <label className="block mb-3 text-sm font-medium">ID Card *</label>
              <div className="flex flex-col md:flex-row gap-4 items-start">
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,application/pdf"
                  onChange={(e) => handleFileChange(e, 'idCard')}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
                />
                {previews.idCard && previews.idCard !== 'PDF_FILE' && (
                  <img src={previews.idCard} alt="ID Card preview" className="w-24 h-24 object-cover rounded-lg border" />
                )}
                {previews.idCard === 'PDF_FILE' && (
                  <div className="w-24 h-24 flex items-center justify-center bg-gray-100 rounded-lg border">
                    <FileText className="size-8 text-gray-400" />
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">JPG, PNG, PDF (Max 30MB)</p>
            </div>

            <div className="border-2 border-dashed rounded-lg p-6">
              <label className="block mb-3 text-sm font-medium">Bonafide Certificate *</label>
              <div className="flex flex-col md:flex-row gap-4 items-start">
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,application/pdf"
                  required
                  onChange={(e) => handleFileChange(e, 'bonafide')}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
                />
                {previews.bonafide && previews.bonafide !== 'PDF_FILE' && (
                  <img src={previews.bonafide} alt="Bonafide preview" className="w-24 h-24 object-cover rounded-lg border" />
                )}
                {previews.bonafide === 'PDF_FILE' && (
                  <div className="w-24 h-24 flex items-center justify-center bg-gray-100 rounded-lg border">
                    <FileText className="size-8 text-gray-400" />
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">JPG, PNG, PDF (Max 30MB)</p>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between gap-4">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={loading}
            >
              Back
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
          )}

          {step < 4 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Next
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={loading || !documents.application || !documents.idCard || !documents.bonafide}
              className="bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-400"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
