import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Eye, CreditCard, FileText, CheckCircle } from 'lucide-react';

interface DepotApplicationsListProps {
  applications: any[];
  type: 'pending' | 'payment-requested' | 'completed';
  onUpdate: () => void;
}

export default function DepotApplicationsList({ applications, type, onUpdate }: DepotApplicationsListProps) {
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');

  const viewApplication = (app: any) => {
    setSelectedApp(app);
    setViewDialogOpen(true);
  };

  const openPaymentDialog = (app: any) => {
    setSelectedApp(app);
    // Set default amount based on pass type
    const defaultAmount = getDefaultAmount(app.passType);
    setPaymentAmount(defaultAmount.toString());
    setPaymentDialogOpen(true);
  };

  const getDefaultAmount = (passType: string) => {
    switch (passType) {
      case 'monthly': return 500;
      case 'quarterly': return 1400;
      case 'yearly': return 5000;
      default: return 500;
    }
  };

  const handleRequestPayment = () => {
    if (!selectedApp || !paymentAmount) return;

    const allApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const appIndex = allApplications.findIndex(
      (app: any) => app.applicationId === selectedApp.applicationId
    );

    if (appIndex >= 0) {
      allApplications[appIndex].payment = {
        required: true,
        status: 'pending',
        amount: parseInt(paymentAmount),
        paymentId: null
      };
      allApplications[appIndex].status = 'payment_requested';
      allApplications[appIndex].updatedAt = new Date().toISOString();
      localStorage.setItem('applications', JSON.stringify(allApplications));
      
      setPaymentDialogOpen(false);
      setSelectedApp(null);
      setPaymentAmount('');
      onUpdate();
    }
  };

  if (applications.length === 0) {
    return (
      <Card className="p-12">
        <div className="text-center">
          <FileText className="size-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-gray-900 mb-2">No Applications</h3>
          <p className="text-gray-600">
            {type === 'pending' && 'No new applications received from admin.'}
            {type === 'payment-requested' && 'No applications waiting for payment.'}
            {type === 'completed' && 'No completed passes yet.'}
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
                  {app.status === 'pass_ready' && (
                    <Badge className="bg-green-100 text-green-700">
                      <CheckCircle className="size-3 mr-1" />
                      Pass Generated
                    </Badge>
                  )}
                </div>
                <div className="grid md:grid-cols-4 gap-4 text-sm">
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
                  {app.payment.amount > 0 && (
                    <div>
                      <span className="text-gray-600">Amount: </span>
                      <span className="text-gray-900">₹{app.payment.amount}</span>
                    </div>
                  )}
                </div>
                
                <div className="mt-2 flex items-center gap-4 text-sm">
                  {app.principalSignature && (
                    <span className="text-green-600">✓ Principal Signed</span>
                  )}
                  {app.adminStamp && (
                    <span className="text-green-600">✓ Admin Stamped</span>
                  )}
                  {app.payment.status === 'paid' && (
                    <span className="text-green-600">✓ Payment Received</span>
                  )}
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
                    onClick={() => openPaymentDialog(app)}
                  >
                    <CreditCard className="size-4 mr-2" />
                    Request Payment
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto" aria-describedby="depot-app-details-description">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription id="depot-app-details-description" className="sr-only">Detailed information about the selected application.</DialogDescription>
          </DialogHeader>
          
          {selectedApp && (
            <div className="space-y-6">
              {/* Application Info */}
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Student: </span>
                  <span className="text-gray-900">{selectedApp.personalDetails.fullName}</span>
                </div>
                <div>
                  <span className="text-gray-600">College: </span>
                  <span className="text-gray-900">{selectedApp.collegeDetails.collegeName}</span>
                </div>
                <div>
                  <span className="text-gray-600">Course: </span>
                  <span className="text-gray-900">{selectedApp.collegeDetails.courseYear}</span>
                </div>
                <div>
                  <span className="text-gray-600">Student ID: </span>
                  <span className="text-gray-900">{selectedApp.collegeDetails.studentId}</span>
                </div>
                <div>
                  <span className="text-gray-600">Route: </span>
                  <span className="text-gray-900">{selectedApp.route.from} → {selectedApp.route.to}</span>
                </div>
                <div>
                  <span className="text-gray-600">Pass Type: </span>
                  <span className="text-gray-900 capitalize">{selectedApp.passType}</span>
                </div>
              </div>

              {/* Documents - Only Photo with Stamp & Signature */}
              <div>
                <h4 className="text-gray-900 mb-3">Student Photo (with Approvals)</h4>
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800 mb-3">
                    📸 This photo contains the principal's signature and official stamp
                  </p>
                  {selectedApp.documents.photo && (
                    <div className="bg-white rounded border-2 border-blue-300 p-4">
                      <img 
                        src={selectedApp.documents.photo} 
                        alt="Student with approvals" 
                        className="w-full max-w-sm mx-auto object-contain rounded"
                      />
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  ℹ️ Original documents (ID proof, bonafide) are kept by admin for verification
                </p>
              </div>

              {/* Signature & Stamp */}
              {(selectedApp.principalSignature || selectedApp.adminStamp) && (
                <div>
                  <h4 className="text-gray-900 mb-3">Verification Details</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {selectedApp.principalSignature && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Principal Signature</p>
                        <div className="border rounded p-4 bg-gray-50">
                          <img 
                            src={selectedApp.principalSignature} 
                            alt="Signature" 
                            className="max-h-24"
                          />
                        </div>
                      </div>
                    )}
                    {selectedApp.adminStamp && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Admin Stamp</p>
                        <div className="border rounded p-4 bg-gray-50">
                          <img 
                            src={selectedApp.adminStamp} 
                            alt="Stamp" 
                            className="max-h-24"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Request Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent aria-describedby="depot-request-payment-description">
          <DialogHeader>
            <DialogTitle>Request Payment</DialogTitle>
            <DialogDescription id="depot-request-payment-description" className="sr-only">Request payment for the selected application.</DialogDescription>
          </DialogHeader>

          {selectedApp && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-gray-900 mb-2">Application Details</h4>
                <div className="text-sm space-y-1">
                  <div>
                    <span className="text-gray-600">Student: </span>
                    <span className="text-gray-900">{selectedApp.personalDetails.fullName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Pass Type: </span>
                    <span className="text-gray-900 capitalize">{selectedApp.passType}</span>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="amount">Payment Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Suggested: ₹{getDefaultAmount(selectedApp.passType)}
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setPaymentDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleRequestPayment}
                  disabled={!paymentAmount || parseInt(paymentAmount) <= 0}
                >
                  <CreditCard className="size-4 mr-2" />
                  Request Payment
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
