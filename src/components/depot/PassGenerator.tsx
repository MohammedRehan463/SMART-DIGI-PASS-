import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { FileCheck, Eye, Download, QrCode, User, IndianRupee } from 'lucide-react';

interface PassGeneratorProps {
  onUpdate: () => void;
}

export default function PassGenerator({ onUpdate }: PassGeneratorProps) {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<'new' | 'paid' | 'ready'>('new');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/depot/applications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      console.log('Full depot applications API response:', data); // Debug log
      if (data.success) {
        const filtered = filter === 'new'
          ? data.applications.filter((app: any) => app.status === 'sent_to_depot' || app.status === 'payment_requested')
          : filter === 'paid'
          ? data.applications.filter((app: any) => app.status === 'paid')
          : data.applications.filter((app: any) => app.status === 'pass_ready' || app.status === 'pass_downloaded');
        console.log('Depot applications:', filtered);
        console.log('First app signature:', filtered[0]?.principalSignature);
        console.log('First app stamp:', filtered[0]?.adminStamp);
        setApplications(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const previewPass = (app: any) => {
    setSelectedApp(app);
    setPreviewDialogOpen(true);
  };

  const handleUploadPass = async (applicationId: string) => {
    if (!uploadFile) {
      alert('Please select a file to upload.');
      return;
    }
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('pass', uploadFile);
      const response = await fetch(`http://localhost:5000/api/depot/application/${applicationId}/upload-pass`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await response.json();
      if (data.success) {
        alert('Pass uploaded successfully!');
        setUploadFile(null);
        fetchApplications();
        onUpdate();
      } else {
        alert(data.message || 'Failed to upload pass');
      }
    } catch (error) {
      console.error('Failed to upload pass:', error);
      alert('Failed to upload pass. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadPass = (passUrl: string) => {
    const url = passUrl.startsWith('http') ? passUrl : `http://localhost:5000${passUrl}`;
    window.open(url, '_blank');
  };

  const requestPayment = async (applicationId: string) => {
    // Prompt for payment amount
    const amountInput = prompt('Enter payment amount (₹):');
    if (!amountInput) return;
    
    const amount = parseFloat(amountInput);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/depot/application/${applicationId}/request-payment`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ amount })
      });

      const data = await response.json();
      
      if (data.success) {
        alert('Payment request sent successfully! Student will be notified.');
        fetchApplications();
        onUpdate();
      } else {
        alert(data.message || 'Failed to request payment');
      }
    } catch (error) {
      console.error('Failed to request payment:', error);
      alert('Failed to request payment. Please try again.');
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

  const getValidityDate = (passType: string) => {
    const today = new Date();
    switch (passType) {
      case 'monthly':
        return new Date(today.setMonth(today.getMonth() + 1)).toLocaleDateString();
      case 'quarterly':
        return new Date(today.setMonth(today.getMonth() + 3)).toLocaleDateString();
      case 'yearly':
        return new Date(today.setFullYear(today.getFullYear() + 1)).toLocaleDateString();
      default:
        return new Date(today.setMonth(today.getMonth() + 1)).toLocaleDateString();
    }
  };

  if (applications.length === 0) {
    return (
      <>
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={filter === 'new' ? 'default' : 'outline'}
            onClick={() => setFilter('new')}
          >
            New Applications
          </Button>
          <Button
            variant={filter === 'paid' ? 'default' : 'outline'}
            onClick={() => setFilter('paid')}
          >
            Paid (Ready to Generate)
          </Button>
          <Button
            variant={filter === 'ready' ? 'default' : 'outline'}
            onClick={() => setFilter('ready')}
          >
            Generated Passes
          </Button>
        </div>

        <Card className="p-12">
          <div className="text-center">
            <Download className="size-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-gray-900 mb-2">
              {filter === 'new' ? 'No Applications Ready' : filter === 'paid' ? 'No Paid Applications' : 'No Passes Generated Yet'}
            </h3>
            <p className="text-gray-600">
              {filter === 'new'
                ? 'Applications sent by admin will appear here. You can request payment from students.'
                : filter === 'paid'
                ? 'Applications with completed payments will appear here for pass generation.'
                : 'Generated passes will appear here.'}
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
          variant={filter === 'new' ? 'default' : 'outline'}
          onClick={() => setFilter('new')}
        >
          New Applications
        </Button>
        <Button
          variant={filter === 'paid' ? 'default' : 'outline'}
          onClick={() => setFilter('paid')}
        >
          Paid (Ready to Generate)
        </Button>
        <Button
          variant={filter === 'ready' ? 'default' : 'outline'}
          onClick={() => setFilter('ready')}
        >
          Generated Passes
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
                    {app.status === 'sent_to_depot' && (
                      <Badge className="bg-blue-100 text-blue-700">
                        Ready for Payment Request
                      </Badge>
                    )}
                    {app.status === 'payment_requested' && (
                      <Badge className="bg-yellow-100 text-yellow-700">
                        Payment Pending: ₹{app.payment?.amount || 0}
                      </Badge>
                    )}
                    {app.payment?.status === 'paid' && (
                      <Badge className="bg-green-100 text-green-700">
                        Payment Received: ₹{app.payment.amount}
                      </Badge>
                    )}
                    {app.status === 'pass_ready' && (
                      <Badge className="bg-purple-100 text-purple-700">
                        Pass Ready
                      </Badge>
                    )}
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
                  
                  {app.status === 'paid' && (
                    <div className="mt-2 flex items-center gap-4 text-sm">
                      <span className="text-green-600">✓ All Approvals Complete</span>
                      <span className="text-green-600">✓ Payment Verified</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => previewPass(app)}
                >
                  <Eye className="size-4 mr-2" />
                  Preview
                </Button>
                {app.status === 'sent_to_depot' && (
                  <Button 
                    size="sm"
                    onClick={() => requestPayment(app._id)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <IndianRupee className="size-4 mr-2" />
                    Request Payment
                  </Button>
                )}
                {app.status === 'paid' && app.payment?.status === 'paid' && (
                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      accept="application/pdf,image/jpeg,image/jpg,image/png,image/gif,image/webp"
                      onChange={e => setUploadFile(e.target.files?.[0] || null)}
                      className="border rounded px-2 py-1 text-sm"
                      disabled={uploading}
                    />
                    <Button
                      size="sm"
                      onClick={() => handleUploadPass(app._id)}
                      disabled={uploading || !uploadFile}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <FileCheck className="size-4 mr-2" />
                      {uploading ? 'Uploading...' : 'Upload Pass'}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Preview Dialog - Simple Photo View */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-2xl" aria-describedby="pass-generator-description">
          <DialogHeader>
            <DialogTitle>Verified Student Application</DialogTitle>
            <DialogDescription id="pass-generator-description" className="sr-only">Application verified by Principal and Admin.</DialogDescription>
          </DialogHeader>

          {selectedApp && (
            <div className="space-y-4">
              {/* Verified Photo with Overlays */}
              <div className="flex justify-center p-6 bg-gray-50 rounded-lg">
                {selectedApp.verifiedPhoto ? (
                  // Use the composite verified photo created by admin
                  <img 
                    src={selectedApp.verifiedPhoto} 
                    alt="Verified Student Application" 
                    width={256}
                    height={256}
                    className="object-contain rounded-lg border-4 border-green-500 shadow-lg"
                  />
                ) : (
                  // Fallback: Use CSS overlays if verifiedPhoto not available
                  <div className="relative inline-block">
                    <img 
                      src={`http://localhost:5000/${selectedApp.documents.application}`} 
                      alt="Verified Student Application" 
                      width={256}
                      height={256}
                      className="object-cover rounded-lg border-4 border-green-500 shadow-lg"
                    />
                    {/* Principal Signature Overlay (Bottom Left) */}
                    {selectedApp.principalSignature && (
                      <img 
                        src={selectedApp.principalSignature} 
                        alt="Signature" 
                        className="absolute bottom-2 left-2 opacity-95 bg-white/70 px-2 py-1 rounded shadow-md"
                        width={64}
                        height={32}
                      />
                    )}
                    {/* Admin Stamp Overlay (Bottom Right) */}
                    {selectedApp.adminStamp && (
                      <img 
                        src={selectedApp.adminStamp} 
                        alt="Stamp" 
                        className="absolute bottom-2 right-2 opacity-95 shadow-md"
                        width={80}
                        height={40}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Student Basic Info */}
              <div className="bg-white border rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Application ID</p>
                    <p className="font-semibold">{selectedApp.applicationId}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Student Name</p>
                    <p className="font-semibold">{selectedApp.personalDetails.fullName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Pass Type</p>
                    <p className="font-semibold capitalize">{selectedApp.passType}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Route</p>
                    <p className="font-semibold">{selectedApp.route.from} → {selectedApp.route.to}</p>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-900">
                  <strong>✓ Verified:</strong> This photo has been verified by the college principal and admin. 
                  You can proceed to request payment from the student.
                </p>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                {/* Download Button */}
                {selectedApp.verifiedPhoto && (
                  <Button
                    variant="outline"
                    className="mr-2 flex items-center"
                    onClick={async () => {
                      try {
                        const response = await fetch(selectedApp.verifiedPhoto, {
                          headers: {
                            // If you need auth, add: 'Authorization': `Bearer ${localStorage.getItem('token')}`
                          }
                        });
                        const blob = await response.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `Verified_Application_${selectedApp.applicationId}.jpg`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        window.URL.revokeObjectURL(url);
                      } catch (err) {
                        alert('Failed to download application.');
                      }
                    }}
                  >
                    <Download className="size-4 mr-2" />
                    Download Application
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  onClick={() => setPreviewDialogOpen(false)}
                >
                  Close
                </Button>
                {selectedApp.status === 'sent_to_depot' && (
                  <Button 
                    onClick={() => {
                      setPreviewDialogOpen(false);
                      requestPayment(selectedApp._id);
                    }}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <IndianRupee className="size-4 mr-2" />
                    Request Payment
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
