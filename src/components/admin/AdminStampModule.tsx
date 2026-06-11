import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Upload, Stamp, ArrowLeft, Save } from 'lucide-react';
import { Button } from '../ui/button';

interface AdminStampModuleProps {
  onUpdate: () => void;
}

export default function AdminStampModule({ onUpdate }: AdminStampModuleProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState<any>(null);
  const [stampFile, setStampFile] = useState<File | null>(null);
  const [stampPreview, setStampPreview] = useState<string>('');

  useEffect(() => {
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const app = applications.find((a: any) => a.applicationId === id);
    setApplication(app);
  }, [id]);

  const handleStampUpload = (file: File) => {
    setStampFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setStampPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddStamp = () => {
    if (!stampPreview) {
      alert('Please upload a stamp image first');
      return;
    }

    if (confirm('Are you sure you want to add this stamp to the application?')) {
      const applications = JSON.parse(localStorage.getItem('applications') || '[]');
      const index = applications.findIndex((a: any) => a.applicationId === id);
      
      if (index !== -1) {
        applications[index].adminStamp = stampPreview;
        applications[index].status = 'stamp_added';
        applications[index].stampedBy = {
          stampedBy: 'Admin',
          stampedAt: new Date().toISOString()
        };
        applications[index].updatedAt = new Date().toISOString();
        
        localStorage.setItem('applications', JSON.stringify(applications));
        alert('Stamp added successfully!');
        onUpdate();
        navigate('/admin/signed');
      }
    }
  };

  if (!application) {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Application Not Found</h2>
      </div>
    );
  }

  if (application.status !== 'principal_signed') {
    return (
      <div className="max-w-4xl">
        <Button variant="outline" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="size-4 mr-2" />
          Back
        </Button>
        <h2 className="text-3xl mb-6">Add Admin Stamp</h2>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <p className="text-lg text-yellow-800">
            This application is not ready for stamping. Current status: {application.status.replace(/_/g, ' ')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <Button variant="outline" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="size-4 mr-2" />
        Back
      </Button>

      <h2 className="text-3xl mb-6">Add Admin Stamp</h2>

      {/* Application Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-xl mb-4">Application Details</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Application ID</p>
            <p className="text-lg">{application.applicationId}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Student Name</p>
            <p className="text-lg">{application.personalDetails.fullName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">College</p>
            <p className="text-lg">{application.collegeDetails.collegeName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Pass Type</p>
            <p className="text-lg capitalize">{application.passType}</p>
          </div>
        </div>
      </div>

      {/* Principal Signature */}
      {application.principalSignature && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-xl mb-4">Principal Signature (Verified)</h3>
          <div className="border-2 border-green-300 rounded-lg p-6 bg-green-50 inline-block">
            <img
              src={application.principalSignature}
              alt="Principal Signature"
              className="max-w-md"
            />
          </div>
        </div>
      )}

      {/* Stamp Upload */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-xl mb-4">Upload Admin Stamp</h3>
        
        <div className="mb-6">
          <label className="block mb-2 text-sm">Upload Stamp Image (PNG with transparent background recommended)</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleStampUpload(e.target.files?.[0] || null)}
              className="hidden"
              id="stamp"
            />
            <label htmlFor="stamp" className="cursor-pointer">
              <Upload className="size-12 mx-auto mb-3 text-gray-400" />
              <p className="text-gray-600">
                {stampFile ? stampFile.name : 'Click to upload stamp image'}
              </p>
            </label>
          </div>
        </div>

        {/* Stamp Preview */}
        {stampPreview && (
          <div>
            <h4 className="mb-2">Stamp Preview</h4>
            <div className="border-2 border-blue-300 rounded-lg p-6 bg-blue-50 inline-block">
              <img
                src={stampPreview}
                alt="Stamp Preview"
                className="max-w-xs"
              />
            </div>
          </div>
        )}
      </div>

      {/* Pre-loaded Stamps Gallery (Optional) */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-xl mb-4">Or Choose from Pre-loaded Stamps</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((num) => (
            <div
              key={num}
              className="border-2 border-gray-300 rounded-lg p-4 cursor-pointer hover:border-blue-500 transition"
              onClick={() => {
                // In real app, this would load actual stamp images
                const canvas = document.createElement('canvas');
                canvas.width = 200;
                canvas.height = 200;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.fillStyle = '#3B82F6';
                  ctx.beginPath();
                  ctx.arc(100, 100, 80, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = 'white';
                  ctx.font = '20px Arial';
                  ctx.textAlign = 'center';
                  ctx.fillText('VERIFIED', 100, 95);
                  ctx.fillText(`Stamp ${num}`, 100, 120);
                  setStampPreview(canvas.toDataURL());
                }
              }}
            >
              <div className="bg-blue-100 h-24 rounded flex items-center justify-center">
                <Stamp className="size-8 text-blue-600" />
              </div>
              <p className="text-sm text-center mt-2">Stamp {num}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex gap-4">
          <Button
            onClick={handleAddStamp}
            disabled={!stampPreview}
            size="lg"
          >
            <Save className="size-5 mr-2" />
            Add Stamp & Save
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate(-1)}
          >
            Cancel
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
        <h4 className="mb-2">Instructions:</h4>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• Upload your official admin stamp image</li>
          <li>• PNG format with transparent background works best</li>
          <li>• Alternatively, choose from pre-loaded stamp templates</li>
          <li>• Once added, the application will be ready to forward to Depot Officer</li>
          <li>• The stamp will be included in the final pass document</li>
        </ul>
      </div>
    </div>
  );
}
