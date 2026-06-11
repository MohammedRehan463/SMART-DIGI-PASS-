import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Stamp, Upload, Send, FileText } from 'lucide-react';
import { Label } from '../ui/label';

interface StampManagerProps {
  applications: any[];
  onUpdate: () => void;
}

export default function StampManager({ applications, onUpdate }: StampManagerProps) {
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [stampDialogOpen, setStampDialogOpen] = useState(false);
  const [uploadedStamp, setUploadedStamp] = useState<string | null>(null);

  const openStampDialog = (app: any) => {
    setSelectedApp(app);
    setUploadedStamp(null);
    setStampDialogOpen(true);
  };

  const handleStampUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedStamp(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyStamp = () => {
    if (!selectedApp || !uploadedStamp) return;

    const allApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const appIndex = allApplications.findIndex(
      (app: any) => app.applicationId === selectedApp.applicationId
    );

    if (appIndex >= 0) {
      allApplications[appIndex].adminStamp = uploadedStamp;
      allApplications[appIndex].status = 'stamp_added';
      allApplications[appIndex].updatedAt = new Date().toISOString();
      localStorage.setItem('applications', JSON.stringify(allApplications));
      
      setStampDialogOpen(false);
      setSelectedApp(null);
      setUploadedStamp(null);
      onUpdate();
    }
  };

  const handleSendToDepot = (applicationId: string) => {
    const allApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const appIndex = allApplications.findIndex((app: any) => app.applicationId === applicationId);

    if (appIndex >= 0) {
      allApplications[appIndex].status = 'sent_to_depot';
      allApplications[appIndex].updatedAt = new Date().toISOString();
      localStorage.setItem('applications', JSON.stringify(allApplications));
      onUpdate();
    }
  };

  if (applications.length === 0) {
    return (
      <Card className="p-12">
        <div className="text-center">
          <Stamp className="size-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-gray-900 mb-2">No Applications Need Stamp</h3>
          <p className="text-gray-600">
            Applications that have been signed by the principal will appear here.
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
                <h3 className="text-gray-900 mb-2">{app.personalDetails.fullName}</h3>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Application ID: </span>
                    <span className="font-mono">{app.applicationId}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">College: </span>
                    <span className="text-gray-900">{app.collegeDetails.collegeName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Status: </span>
                    <span className="text-gray-900 capitalize">
                      {app.status === 'principal_signed' ? 'Need Stamp' : 'Stamp Added'}
                    </span>
                  </div>
                </div>
                
                {app.principalSignature && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-sm text-green-600">✓ Principal Signature Available</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                {app.status === 'principal_signed' && (
                  <Button 
                    size="sm"
                    onClick={() => openStampDialog(app)}
                  >
                    <Stamp className="size-4 mr-2" />
                    Add Stamp
                  </Button>
                )}

                {app.status === 'stamp_added' && (
                  <Button 
                    size="sm"
                    onClick={() => handleSendToDepot(app.applicationId)}
                  >
                    <Send className="size-4 mr-2" />
                    Send to Depot
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Stamp Dialog */}
      <Dialog open={stampDialogOpen} onOpenChange={setStampDialogOpen}>
        <DialogContent className="max-w-2xl" aria-describedby="stamp-manager-description">
          <DialogHeader>
            <DialogTitle>Add Official Stamp</DialogTitle>
            <DialogDescription id="stamp-manager-description" className="sr-only">Add an official stamp to the selected application.</DialogDescription>
          </DialogHeader>

          {selectedApp && (
            <div className="space-y-6">
              {/* Application Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-gray-900 mb-2">Application Details</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Student: </span>
                    <span className="text-gray-900">{selectedApp.personalDetails.fullName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Application ID: </span>
                    <span className="font-mono">{selectedApp.applicationId}</span>
                  </div>
                </div>
              </div>

              {/* Principal Signature Preview */}
              {selectedApp.principalSignature && (
                <div>
                  <Label>Principal Signature (Verified)</Label>
                  <div className="mt-2 border rounded-lg p-4 bg-white">
                    <img 
                      src={selectedApp.principalSignature} 
                      alt="Principal Signature" 
                      className="max-h-32 mx-auto"
                    />
                  </div>
                </div>
              )}

              {/* Stamp Upload */}
              <div>
                <Label>Upload Official Stamp</Label>
                <div className="mt-2">
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-blue-500">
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
                        <Upload className="size-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-600">Click to upload stamp image</p>
                        <p className="text-sm text-gray-500 mt-1">PNG or JPG (recommended: transparent background)</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Preview */}
              {uploadedStamp && (
                <div>
                  <Label>Preview</Label>
                  <div className="mt-2 border rounded-lg p-6 bg-gray-50">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Principal Signature</p>
                        {selectedApp.principalSignature && (
                          <img 
                            src={selectedApp.principalSignature} 
                            alt="Signature" 
                            className="h-20 border-b border-gray-300 pb-2"
                          />
                        )}
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Official Stamp</p>
                        <img 
                          src={uploadedStamp} 
                          alt="Stamp" 
                          className="h-20"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setStampDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleApplyStamp}
                  disabled={!uploadedStamp}
                >
                  <Stamp className="size-4 mr-2" />
                  Apply Stamp & Save
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
