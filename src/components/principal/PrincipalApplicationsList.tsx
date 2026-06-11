import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Edit, Eye, CheckCircle, FileText, User } from 'lucide-react';
import SignatureCanvas from './SignatureCanvas';

interface PrincipalApplicationsListProps {
  onUpdate: () => void;
}

export default function PrincipalApplicationsList({ onUpdate }: PrincipalApplicationsListProps) {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [signDialogOpen, setSignDialogOpen] = useState(false);
  const [filter, setFilter] = useState<'pending' | 'signed'>('pending');

  useEffect(() => {
    fetchApplications();
    setSelectedApp(null);
    setViewDialogOpen(false);
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/principal/applications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        const filtered = filter === 'pending' 
          ? data.applications.filter((app: any) => app.status === 'sent_to_principal')
          : data.applications.filter((app: any) => app.status !== 'sent_to_principal');
        setApplications(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewApplication = (app: any) => {
    if (app) {
      setSelectedApp(app);
      setViewDialogOpen(true);
    }
  };

  const openSignDialog = (app: any) => {
    setSelectedApp(app);
    setSignDialogOpen(true);
  };

  const handleSignatureSubmit = async (signature: string) => {
    if (!selectedApp) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/principal/application/${selectedApp._id}/sign`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ signature })
      });

      const data = await response.json();
      if (data.success) {
        setSignDialogOpen(false);
        setSelectedApp(null);
        fetchApplications();
        onUpdate();
      } else {
        alert(data.message || 'Failed to sign application');
      }
    } catch (error) {
      console.error('Failed to sign application:', error);
      alert('Failed to sign application');
    }
  };

  if (loading) {
    return (
      <Card className="p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading applications...</p>
        </div>
      </Card>
    );
  }

  if (applications.length === 0) {
    // Always ensure dialog is closed and selectedApp is cleared if no applications
    if (viewDialogOpen || selectedApp) {
      setViewDialogOpen(false);
      setSelectedApp(null);
    }
    return (
      <>
        {/* Filter Tabs always visible */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={filter === 'pending' ? 'default' : 'outline'}
            onClick={() => {
              setFilter('pending');
              setSelectedApp(null);
              setViewDialogOpen(false);
            }}
          >
            Pending Signature
          </Button>
          <Button
            variant={filter === 'signed' ? 'default' : 'outline'}
            onClick={() => {
              setFilter('signed');
              setSelectedApp(null);
              setViewDialogOpen(false);
            }}
          >
            Signed Applications
          </Button>
        </div>
        <Card className="p-12">
          <div className="text-center">
            <FileText className="size-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-gray-900 mb-2">
              {filter === 'pending' ? 'No Pending Applications' : 'No Signed Applications'}
            </h3>
            <p className="text-gray-600">
              {filter === 'pending' 
                ? 'Applications sent by admin for signature will appear here.'
                : 'Applications you have signed will appear here.'
              }
            </p>
          </div>
        </Card>
      </>
    );
  }

  return (
    <>
      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={filter === 'pending' ? 'default' : 'outline'}
          onClick={() => {
            setFilter('pending');
            setSelectedApp(null);
            setViewDialogOpen(false);
          }}
        >
          Pending Signature
        </Button>
        <Button
          variant={filter === 'signed' ? 'default' : 'outline'}
          onClick={() => {
            setFilter('signed');
            setSelectedApp(null);
            setViewDialogOpen(false);
          }}
        >
          Signed Applications
        </Button>
      </div>

      <div className="space-y-4">
        {applications.map((app) => (
          <Card key={app._id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex gap-4 flex-1">
                <div className="bg-blue-100 p-3 rounded-full h-fit">
                  <User className="size-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-gray-900">{app.personalDetails.fullName}</h3>
                    <Badge variant="outline">{app.applicationId}</Badge>
                    {app.principalSignature && (
                      <Badge className="bg-green-100 text-green-700">
                        <CheckCircle className="size-3 mr-1" />
                        Signed
                      </Badge>
                    )}
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">College: </span>
                      <span className="text-gray-900">{app.collegeDetails.collegeName}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Course: </span>
                      <span className="text-gray-900">{app.collegeDetails.courseYear}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Pass Type: </span>
                      <span className="text-gray-900 capitalize">{app.passType}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => viewApplication(app)}
                >
                  <Eye className="size-4 mr-2" />
                  View
                </Button>

                {filter === 'pending' && !app.principalSignature && (
                  <Button 
                    size="sm"
                    onClick={() => openSignDialog(app)}
                  >
                    <Edit className="size-4 mr-2" />
                    Sign
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto" aria-describedby="principal-app-details-description">
          <DialogHeader className="pb-4 border-b flex justify-between items-center">
            <div>
              <DialogTitle className="text-2xl">Application Details</DialogTitle>
              <DialogDescription id="principal-app-details-description" className="sr-only">Detailed information about the selected application.</DialogDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => { setViewDialogOpen(false); setSelectedApp(null); }}>
              Close
            </Button>
          </DialogHeader>
          {selectedApp && applications.length > 0 && (
            <div className="space-y-6 pt-4">
              {/* Personal Details */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg text-gray-900 mb-3">Personal Details</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Name:</p>
                    <p className="text-gray-900 font-medium">{selectedApp.personalDetails.fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">DOB:</p>
                    <p className="text-gray-900 font-medium">{selectedApp.personalDetails.dateOfBirth}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Gender:</p>
                    <p className="text-gray-900 font-medium capitalize">{selectedApp.personalDetails.gender}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email:</p>
                    <p className="text-gray-900 font-medium break-all">{selectedApp.personalDetails.email}</p>
                  </div>
                </div>
              </div>

              {/* College Details */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg text-gray-900 mb-3">College Details</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Course:</p>
                    <p className="text-gray-900 font-medium">{selectedApp.collegeDetails.courseYear}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pass Type:</p>
                    <p className="text-gray-900 font-medium capitalize">{selectedApp.passType}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">College:</p>
                    <p className="text-gray-900 font-medium">{selectedApp.collegeDetails.collegeName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Student ID:</p>
                    <p className="text-gray-900 font-medium">{selectedApp.collegeDetails.studentId}</p>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg text-gray-900 mb-3">Documents</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Application (Photo)</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => window.open(selectedApp.documents.application, '_blank')}
                    >
                      <Eye className="size-4 mr-2" />
                      View Application
                    </Button>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">ID Card</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => window.open(selectedApp.documents.idCard, '_blank')}
                    >
                      <Eye className="size-4 mr-2" />
                      View ID Card
                    </Button>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Bonafide Certificate</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => window.open(selectedApp.documents.bonafide, '_blank')}
                    >
                      <Eye className="size-4 mr-2" />
                      View Bonafide
                    </Button>
                  </div>
                </div>
              </div>

              {/* Signature if exists */}
              {selectedApp.principalSignature && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-lg text-gray-900 mb-3">Principal Signature</h3>
                  <div className="border-2 border-green-200 rounded-lg p-4 bg-white flex justify-center">
                    <img 
                      src={selectedApp.principalSignature} 
                      alt="Principal Signature" 
                      className="max-h-32 object-contain"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Signature Dialog */}
      <Dialog open={signDialogOpen} onOpenChange={setSignDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" aria-describedby="principal-sign-description">
          <DialogHeader className="pb-4 border-b sticky top-0 bg-white z-10">
            <DialogTitle>Sign Application</DialogTitle>
            <DialogDescription id="principal-sign-description" className="sr-only">Sign the selected application using your digital signature.</DialogDescription>
          </DialogHeader>

          {selectedApp && (
            <div className="pt-4">
              <SignatureCanvas
                application={selectedApp}
                onSubmit={handleSignatureSubmit}
                onCancel={() => setSignDialogOpen(false)}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
