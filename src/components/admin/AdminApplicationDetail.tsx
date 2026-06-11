import { ArrowLeft, User, School, MapPin, FileText, Mail, Phone, CheckCircle, XCircle, Send, Stamp, Upload } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { useState } from 'react';
import { Label } from '../ui/label';

interface ApplicationDetailProps {
  application: any;
  onBack: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onSendToPrincipal: (id: string) => void;
}

export default function AdminApplicationDetail({
  application,
  onBack,
  onApprove,
  onReject,
  onSendToPrincipal
}: ApplicationDetailProps) {
  const [uploadedStamp, setUploadedStamp] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleStampUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedStamp(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddStamp = async () => {
    if (!uploadedStamp) return;
    
    setIsUploading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/application/${application._id}/add-stamp`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ stamp: uploadedStamp })
      });

      const data = await response.json();

      if (data.success) {
        alert('Stamp added successfully!');
        onBack();
      } else {
        alert(data.message || 'Failed to add stamp');
      }
    } catch (error) {
      console.error('Add stamp error:', error);
      alert('Failed to add stamp');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendToDepot = async () => {
    if (!confirm('Send this application to Depot? Only the photo with stamp and signature will be forwarded.')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/application/${application._id}/send-to-depot`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        alert('Application sent to Depot!');
        onBack();
      } else {
        alert(data.message || 'Failed to send to depot');
      }
    } catch (error) {
      console.error('Send to depot error:', error);
      alert('Failed to send to depot');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'submitted': 'bg-blue-100 text-blue-800',
      'admin_approved': 'bg-green-100 text-green-800',
      'sent_to_principal': 'bg-purple-100 text-purple-800',
      'principal_signed': 'bg-indigo-100 text-indigo-800',
      'stamp_added': 'bg-yellow-100 text-yellow-800',
      'sent_to_depot': 'bg-orange-100 text-orange-800',
      'payment_requested': 'bg-pink-100 text-pink-800',
      'paid': 'bg-teal-100 text-teal-800',
      'pass_ready': 'bg-emerald-100 text-emerald-800',
      'rejected': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button onClick={onBack} variant="outline" size="sm">
          <ArrowLeft className="size-4 mr-2" />
          Back
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Application Details</h2>
          <p className="text-gray-600">{application.applicationId}</p>
        </div>
        <span className={`ml-auto px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
          {application.status.replace(/_/g, ' ').toUpperCase()}
        </span>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <User className="size-5 text-blue-600" />
            Personal Details
          </h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="font-medium">{application.personalDetails?.fullName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Date of Birth</p>
              <p className="font-medium">
                {new Date(application.personalDetails?.dateOfBirth).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Gender</p>
              <p className="font-medium capitalize">{application.personalDetails?.gender}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Address</p>
              <p className="font-medium">{application.personalDetails?.address}</p>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-gray-400" />
              <p className="font-medium">{application.personalDetails?.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="size-4 text-gray-400" />
              <p className="font-medium">{application.personalDetails?.mobile}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <School className="size-5 text-blue-600" />
            College Details
          </h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">College Name</p>
              <p className="font-medium">{application.collegeDetails?.collegeName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Course & Year</p>
              <p className="font-medium">{application.collegeDetails?.courseYear}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Student ID</p>
              <p className="font-medium">{application.collegeDetails?.studentId}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <MapPin className="size-5 text-blue-600" />
            Route & Pass Details
          </h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">From</p>
              <p className="font-medium">{application.route?.from}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">To</p>
              <p className="font-medium">{application.route?.to}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Pass Type</p>
              <p className="font-medium capitalize">{application.passType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Submitted On</p>
              <p className="font-medium">
                {new Date(application.submittedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <FileText className="size-5 text-blue-600" />
            Uploaded Documents
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">Application (Photo)</p>
                <p className="text-sm text-gray-500">Student application photo</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(application.documents?.application, '_blank')}
              >
                View
              </Button>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">ID Card</p>
                <p className="text-sm text-gray-500">Student ID card</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(application.documents?.idCard, '_blank')}
              >
                View
              </Button>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">Bonafide Certificate</p>
                <p className="text-sm text-gray-500">College bonafide</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(application.documents?.bonafide, '_blank')}
              >
                View
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Principal Signature (if available) */}
      {application.principalSignature && (
        <Card className="p-6 bg-green-50 border-green-200">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-green-900">
            <CheckCircle className="size-5 text-green-600" />
            Principal Signature (Verified)
          </h3>
          <div className="bg-white border-2 border-green-300 rounded-lg p-6 flex justify-center">
            <img 
              src={application.principalSignature}
              alt="Principal Signature" 
              className="max-h-32 object-contain"
            />
          </div>
        </Card>
      )}

      {/* Add Stamp Section (for principal_signed status) */}
      {application.status === 'principal_signed' && (
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Stamp className="size-5 text-blue-600" />
            Add Official Stamp
          </h3>
          
          <div className="space-y-4">
            <div>
              <Label>Upload Official Stamp</Label>
              <div className="mt-2">
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-300 rounded-lg p-8 cursor-pointer hover:border-blue-500 bg-white">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files && handleStampUpload(e.target.files[0])}
                  />
                  {uploadedStamp ? (
                    <img 
                      src={uploadedStamp} 
                      alt="Stamp" 
                      className="max-h-40"
                    />
                  ) : (
                    <div className="text-center">
                      <Upload className="size-12 text-blue-400 mx-auto mb-3" />
                      <p className="text-gray-700 font-medium">Click to upload stamp image</p>
                      <p className="text-sm text-gray-600 mt-1">PNG or JPG (recommended: transparent background)</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {uploadedStamp && (
              <div className="bg-white border rounded-lg p-4">
                <Label className="mb-3 block">Preview: Photo with Stamp & Signature</Label>
                
                {/* Preview the actual photo with overlays */}
                <div className="flex justify-center mb-4">
                  <div className="relative inline-block">
                    <img 
                      src={application.documents?.application} 
                      alt="Application Photo" 
                      className="w-48 h-48 object-cover rounded-lg border-2 border-blue-300"
                    />
                    {/* Signature overlay (bottom left) */}
                    <img 
                      src={application.principalSignature} 
                      alt="Signature" 
                      className="absolute bottom-2 left-2 h-8 w-auto opacity-90 bg-white/70 px-1 rounded"
                    />
                    {/* Stamp overlay (bottom right) */}
                    <img 
                      src={uploadedStamp} 
                      alt="Stamp" 
                      className="absolute bottom-2 right-2 h-10 w-auto opacity-90"
                    />
                  </div>
                </div>
                
                <div className="flex items-center justify-center gap-8 p-4 bg-gray-50 rounded border-2 border-dashed">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Principal Signature</p>
                    <img 
                      src={application.principalSignature} 
                      alt="Signature" 
                      className="h-16 object-contain"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Official Stamp</p>
                    <img 
                      src={uploadedStamp} 
                      alt="Stamp" 
                      className="h-16 object-contain"
                    />
                  </div>
                </div>
                <p className="text-sm text-blue-600 mt-3 text-center font-medium">
                  ℹ️ This verified photo (with stamp & signature) will be sent to depot
                </p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Admin Stamp (if already added) - Show verified photo */}
      {application.adminStamp && (
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-yellow-900">
            <Stamp className="size-5 text-yellow-600" />
            Verified Photo (Ready for Depot)
          </h3>
          <div className="bg-white border-2 border-yellow-300 rounded-lg p-6">
            <div className="flex justify-center mb-4">
              {application.verifiedPhoto ? (
                // Show the composite verified photo created by backend
                <img 
                  src={application.verifiedPhoto} 
                  alt="Verified Student Photo" 
                  className="w-48 h-auto object-contain rounded-lg border-2 border-gray-300"
                />
              ) : (
                // Fallback: show separate overlays (old method)
                <div className="relative inline-block">
                  <img 
                    src={`http://localhost:5000/${application.documents?.photo}`} 
                    alt="Student Photo" 
                    className="w-48 h-48 object-cover rounded-lg border-2 border-gray-300"
                  />
                  <img 
                    src={application.principalSignature} 
                    alt="Signature" 
                    className="absolute bottom-2 left-2 h-8 w-auto opacity-90 bg-white/70 px-1 rounded"
                  />
                  <img 
                    src={application.adminStamp} 
                    alt="Stamp" 
                    className="absolute bottom-2 right-2 h-10 w-auto opacity-90"
                  />
                </div>
              )}
            </div>
            <p className="text-center text-sm text-yellow-800">
              Photo verified with principal signature and official stamp
            </p>
          </div>
        </Card>
      )}

      {/* Rejection Details (if rejected) */}
      {application.status === 'rejected' && application.rejectionReason && (
        <Card className="p-6 bg-red-50 border-red-200">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-red-900">
            <XCircle className="size-5 text-red-600" />
            Application Rejected
          </h3>
          <div className="bg-white border-2 border-red-300 rounded-lg p-4">
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Rejection Reason:</p>
                <p className="font-medium text-gray-900">{application.rejectionReason}</p>
              </div>
              {application.rejectedAt && (
                <div>
                  <p className="text-sm text-gray-600">Rejected On:</p>
                  <p className="font-medium text-gray-900">
                    {new Date(application.rejectedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Actions</h3>
        <div className="flex gap-3">
          {application.status === 'submitted' && (
            <>
              <Button
                onClick={() => onApprove(application._id)}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="size-4 mr-2" />
                Approve Application
              </Button>
              <Button
                onClick={() => onReject(application._id)}
                variant="destructive"
              >
                <XCircle className="size-4 mr-2" />
                Reject Application
              </Button>
            </>
          )}

          {application.status === 'admin_approved' && (
            <Button
              onClick={() => onSendToPrincipal(application._id)}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Send className="size-4 mr-2" />
              Send to Principal for Signature
            </Button>
          )}

          {application.status === 'principal_signed' && (
            <Button
              onClick={handleAddStamp}
              disabled={!uploadedStamp || isUploading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Stamp className="size-4 mr-2" />
              {isUploading ? 'Adding Stamp...' : 'Add Stamp & Save'}
            </Button>
          )}

          {application.status === 'stamp_added' && (
            <Button
              onClick={handleSendToDepot}
              className="bg-orange-600 hover:bg-orange-700"
            >
              <Send className="size-4 mr-2" />
              Send to Depot (Photo + Stamp + Signature)
            </Button>
          )}

          {!['submitted', 'admin_approved', 'principal_signed', 'stamp_added'].includes(application.status) && (
            <div className="text-sm text-gray-600">
              No actions available at this stage. Current status: {application.status.replace(/_/g, ' ')}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
