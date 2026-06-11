import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Eye, CheckCircle, Send, FileText } from 'lucide-react';

interface ApplicationsListProps {
  applications: any[];
  type: 'pending' | 'approved' | 'sent';
  onUpdate: () => void;
}

export default function ApplicationsList({ applications, type, onUpdate }: ApplicationsListProps) {
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const handleApprove = (applicationId: string) => {
    const allApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const appIndex = allApplications.findIndex((app: any) => app.applicationId === applicationId);
    
    if (appIndex >= 0) {
      allApplications[appIndex].status = 'admin_approved';
      allApplications[appIndex].updatedAt = new Date().toISOString();
      localStorage.setItem('applications', JSON.stringify(allApplications));
      onUpdate();
    }
  };

  const handleSendToPrincipal = (applicationId: string) => {
    const allApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const appIndex = allApplications.findIndex((app: any) => app.applicationId === applicationId);
    
    if (appIndex >= 0) {
      allApplications[appIndex].status = 'sent_to_principal';
      allApplications[appIndex].updatedAt = new Date().toISOString();
      localStorage.setItem('applications', JSON.stringify(allApplications));
      onUpdate();
    }
  };

  const viewApplication = (app: any) => {
    setSelectedApp(app);
    setViewDialogOpen(true);
  };

  if (applications.length === 0) {
    return (
      <Card className="p-12">
        <div className="text-center">
          <FileText className="size-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-gray-900 mb-2">No Applications</h3>
          <p className="text-gray-600">
            {type === 'pending' && 'No pending applications to review.'}
            {type === 'approved' && 'No approved applications waiting for principal.'}
            {type === 'sent' && 'No applications sent to depot yet.'}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {applications.map((app) => (
          <Card key={app.applicationId} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-gray-900">{app.personalDetails.fullName}</h3>
                  <Badge variant="outline">{app.applicationId}</Badge>
                </div>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">College: </span>
                    <span className="text-gray-900">{app.collegeDetails.collegeName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Route: </span>
                    <span className="text-gray-900">{app.route.from} → {app.route.to}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Pass Type: </span>
                    <span className="text-gray-900 capitalize">{app.passType}</span>
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  Submitted: {new Date(app.submittedAt).toLocaleString()}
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

                {type === 'pending' && (
                  <Button 
                    size="sm"
                    onClick={() => handleApprove(app.applicationId)}
                  >
                    <CheckCircle className="size-4 mr-2" />
                    Approve
                  </Button>
                )}

                {type === 'approved' && app.status === 'admin_approved' && (
                  <Button 
                    size="sm"
                    onClick={() => handleSendToPrincipal(app.applicationId)}
                  >
                    <Send className="size-4 mr-2" />
                    Send to Principal
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto" aria-describedby="admin-app-details-description">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription id="admin-app-details-description" className="sr-only">Detailed information about the selected application.</DialogDescription>
          </DialogHeader>
          
          {selectedApp && (
            <div className="space-y-6">
              {/* Personal Details */}
              <div>
                <h3 className="text-gray-900 mb-3">Personal Details</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Name: </span>
                    <span className="text-gray-900">{selectedApp.personalDetails.fullName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">DOB: </span>
                    <span className="text-gray-900">{selectedApp.personalDetails.dateOfBirth}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Gender: </span>
                    <span className="text-gray-900 capitalize">{selectedApp.personalDetails.gender}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Email: </span>
                    <span className="text-gray-900">{selectedApp.personalDetails.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Mobile: </span>
                    <span className="text-gray-900">{selectedApp.personalDetails.mobile}</span>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-gray-600">Address: </span>
                    <span className="text-gray-900">{selectedApp.personalDetails.address}</span>
                  </div>
                </div>
              </div>

              {/* College Details */}
              <div>
                <h3 className="text-gray-900 mb-3">College Details</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">College: </span>
                    <span className="text-gray-900">{selectedApp.collegeDetails.collegeName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Course & Year: </span>
                    <span className="text-gray-900">{selectedApp.collegeDetails.courseYear}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Student ID: </span>
                    <span className="text-gray-900">{selectedApp.collegeDetails.studentId}</span>
                  </div>
                </div>
              </div>

              {/* Route Details */}
              <div>
                <h3 className="text-gray-900 mb-3">Route & Pass Details</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">From: </span>
                    <span className="text-gray-900">{selectedApp.route.from}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">To: </span>
                    <span className="text-gray-900">{selectedApp.route.to}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Pass Type: </span>
                    <span className="text-gray-900 capitalize">{selectedApp.passType}</span>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="text-gray-900 mb-3">Uploaded Documents</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Student Photo</p>
                    {selectedApp.documents.photo && (
                      <img 
                        src={selectedApp.documents.photo} 
                        alt="Student" 
                        className="w-full h-40 object-cover rounded border"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">ID Proof</p>
                    {selectedApp.documents.idProof && (
                      <img 
                        src={selectedApp.documents.idProof} 
                        alt="ID Proof" 
                        className="w-full h-40 object-cover rounded border"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Bonafide Certificate</p>
                    {selectedApp.documents.bonafide && (
                      <img 
                        src={selectedApp.documents.bonafide} 
                        alt="Bonafide" 
                        className="w-full h-40 object-cover rounded border"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
