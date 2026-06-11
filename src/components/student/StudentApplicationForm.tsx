import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { Button } from '../ui/button';

interface StudentApplicationFormProps {
  user: any;
  onSubmit: () => void;
}

export default function StudentApplicationForm({ user, onSubmit }: StudentApplicationFormProps) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    // Application Type
    applicationType: 'fresh',
    
    // Personal Details
    fullName: user.name || '',
    dateOfBirth: '',
    gender: '',
    email: user.email || '',
    mobile: user.mobile || '',
    address: '',
    
    // College Details
    collegeName: '',
    courseYear: '',
    rollNumber: '',
    studentId: '',
    
    // Route Details
    fromLocation: '',
    toLocation: '',
    routeNumber: '',
    
    // Pass Details
    passType: 'monthly'
  });

  const [documents, setDocuments] = useState({
    photo: null as File | null,
    bonafide: null as File | null,
    idProof: null as File | null
  });

  const handleFileChange = (field: string, file: File | null) => {
    setDocuments({ ...documents, [field]: file });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate documents
    if (!documents.photo || !documents.bonafide || !documents.idProof) {
      alert('Please upload all required documents');
      return;
    }

    // Mock file upload - In real app, files would be uploaded to server
    const fileReaders: Promise<any>[] = [];
    
    Object.entries(documents).forEach(([key, file]) => {
      if (file) {
        const promise = new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({ [key]: reader.result });
          };
          reader.readAsDataURL(file);
        });
        fileReaders.push(promise);
      }
    });

    Promise.all(fileReaders).then((results) => {
      const uploadedDocs = Object.assign({}, ...results);

      // Create application
      const applications = JSON.parse(localStorage.getItem('applications') || '[]');
      
      const newApplication = {
        applicationId: `APP${Date.now()}`,
        userId: user.id,
        personalDetails: {
          fullName: formData.fullName,
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          email: formData.email,
          mobile: formData.mobile,
          address: formData.address
        },
        collegeDetails: {
          collegeName: formData.collegeName,
          courseYear: formData.courseYear,
          rollNumber: formData.rollNumber,
          studentId: formData.studentId
        },
        route: {
          from: formData.fromLocation,
          to: formData.toLocation,
          routeNumber: formData.routeNumber
        },
        passType: formData.passType,
        documents: uploadedDocs,
        status: 'submitted',
        payment: {
          required: false,
          status: 'not_initiated',
          amount: 0
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      applications.push(newApplication);
      localStorage.setItem('applications', JSON.stringify(applications));

      alert('Application submitted successfully!');
      onSubmit();
      navigate('/student/status');
    });
  };

  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl mb-6">Apply for Bus Pass</h2>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Application Type */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md p-6 border-2 border-blue-200">
          <h3 className="text-xl mb-4 font-semibold text-blue-900">Application Type</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <label className={`flex items-center justify-center p-6 border-2 rounded-lg cursor-pointer transition-all ${
              formData.applicationType === 'fresh' 
                ? 'border-blue-600 bg-blue-100 shadow-md' 
                : 'border-gray-300 bg-white hover:border-blue-400'
            }`}>
              <input
                type="radio"
                name="applicationType"
                value="fresh"
                checked={formData.applicationType === 'fresh'}
                onChange={(e) => setFormData({ ...formData, applicationType: e.target.value })}
                className="mr-3 w-5 h-5"
              />
              <div>
                <p className="text-lg font-semibold">Fresh Application</p>
                <p className="text-sm text-gray-600">Apply for a new bus pass</p>
              </div>
            </label>
            <label className={`flex items-center justify-center p-6 border-2 rounded-lg cursor-pointer transition-all ${
              formData.applicationType === 'renewal' 
                ? 'border-green-600 bg-green-100 shadow-md' 
                : 'border-gray-300 bg-white hover:border-green-400'
            }`}>
              <input
                type="radio"
                name="applicationType"
                value="renewal"
                checked={formData.applicationType === 'renewal'}
                onChange={(e) => setFormData({ ...formData, applicationType: e.target.value })}
                className="mr-3 w-5 h-5"
              />
              <div>
                <p className="text-lg font-semibold">Renewal</p>
                <p className="text-sm text-gray-600">Renew existing bus pass</p>
              </div>
            </label>
          </div>
          {formData.applicationType === 'renewal' && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> You can reuse your previous documents and details. Just verify and update if needed.
              </p>
            </div>
          )}
        </div>

        {/* Personal Details */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl mb-4">Personal Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 text-sm">Full Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Date of Birth</label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block mb-2 text-sm">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Mobile Number</label>
              <input
                type="tel"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm">Address</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                rows={3}
                required
              />
            </div>
          </div>
        </div>

        {/* College Details */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl mb-4">College Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm">College Name</label>
              <input
                type="text"
                value={formData.collegeName}
                onChange={(e) => setFormData({ ...formData, collegeName: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Course & Year</label>
              <input
                type="text"
                value={formData.courseYear}
                onChange={(e) => setFormData({ ...formData, courseYear: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., B.Tech 2nd Year"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Roll Number</label>
              <input
                type="text"
                value={formData.rollNumber}
                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Student ID</label>
              <input
                type="text"
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
          </div>
        </div>

        {/* Route Details */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl mb-4">Route Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 text-sm">From Location</label>
              <input
                type="text"
                value={formData.fromLocation}
                onChange={(e) => setFormData({ ...formData, fromLocation: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., Central Station"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">To Location</label>
              <input
                type="text"
                value={formData.toLocation}
                onChange={(e) => setFormData({ ...formData, toLocation: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., College Campus"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Route Number</label>
              <input
                type="text"
                value={formData.routeNumber}
                onChange={(e) => setFormData({ ...formData, routeNumber: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., Route 45"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Pass Type</label>
              <select
                value={formData.passType}
                onChange={(e) => setFormData({ ...formData, passType: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
        </div>

        {/* Documents Upload */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl mb-4">Upload Documents</h3>
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm">Passport Size Photo *</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange('photo', e.target.files?.[0] || null)}
                  className="hidden"
                  id="photo"
                  required
                />
                <label htmlFor="photo" className="cursor-pointer">
                  <Upload className="size-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    {documents.photo ? documents.photo.name : 'Click to upload photo'}
                  </p>
                </label>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">College Bonafide Certificate *</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileChange('bonafide', e.target.files?.[0] || null)}
                  className="hidden"
                  id="bonafide"
                  required
                />
                <label htmlFor="bonafide" className="cursor-pointer">
                  <Upload className="size-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    {documents.bonafide ? documents.bonafide.name : 'Click to upload bonafide'}
                  </p>
                </label>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">ID Proof (Aadhar/PAN/Driving License) *</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileChange('idProof', e.target.files?.[0] || null)}
                  className="hidden"
                  id="idProof"
                  required
                />
                <label htmlFor="idProof" className="cursor-pointer">
                  <Upload className="size-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    {documents.idProof ? documents.idProof.name : 'Click to upload ID proof'}
                  </p>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button type="submit" size="lg">Submit Application</Button>
          <Button type="button" variant="outline" size="lg" onClick={() => window.history.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
