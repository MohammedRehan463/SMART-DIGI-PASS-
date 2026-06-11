import { useState } from 'react';
import { Download, FileCheck, QrCode } from 'lucide-react';
import { Button } from '../ui/button';


interface StudentDownloadProps {
  application: any;
  onDownloadComplete?: () => void;
}


function StudentDownload({ application, onDownloadComplete }: StudentDownloadProps) {
  const [downloadCount, setDownloadCount] = useState(application?.downloadCount || 0);
  const [status, setStatus] = useState(application?.status);
  const [validUntil, setValidUntil] = useState(application?.validUntil);
  const [error, setError] = useState('');

  if (!application) {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Download Pass</h2>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <p className="text-lg text-yellow-800">No application found.</p>
        </div>
      </div>
    );
  }

  if (downloadCount >= 2) {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Download Pass</h2>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-lg text-blue-800">You have reached your download limit. Current status: pass downloaded</p>
          {validUntil && (
            <p className="text-green-700 mt-2">Expiry Date: {new Date(validUntil).toLocaleDateString()}</p>
          )}
        </div>
      </div>
    );
  }

  if (status !== 'pass_ready' && status !== 'pass_downloaded') {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Download Pass</h2>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-lg text-blue-800">Your pass is not ready yet. Current status: {status?.replace(/_/g, ' ')}</p>
        </div>
      </div>
    );
  }

  const handleDownload = async () => {
    try {
      // Download pass from backend
      const response = await fetch('http://localhost:5000/api/student/pass/download', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to download pass');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bus-pass-${application.applicationId}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      // Optimistically increment download count
      setDownloadCount((prev: number) => prev + 1);

      // Mark as downloaded in backend and wait for response
      const markRes = await fetch('http://localhost:5000/api/student/pass/mark-downloaded', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      const markData = await markRes.json();
      if (!markRes.ok) {
        setError(markData.message || 'Failed to update pass status');
        // Rollback optimistic update if backend fails
        setDownloadCount((prev: number) => prev - 1);
        return;
      }
      setDownloadCount(markData.downloadCount);
      setStatus('pass_downloaded');
      setValidUntil(markData.validUntil);
      if (typeof onDownloadComplete === 'function') {
        onDownloadComplete();
      }
    } catch (err) {
      setError('Failed to download pass. Please try again.');
      setDownloadCount((prev: number) => (prev > 0 ? prev - 1 : 0));
    }
  };

  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl mb-6">Download Pass</h2>

      <div className="bg-green-50 border-2 border-green-300 rounded-lg p-8 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-green-500 text-white p-4 rounded-full">
            <FileCheck className="size-8" />
          </div>
          <div>
            <h3 className="text-2xl text-green-800">Your Pass is Ready!</h3>
            <p className="text-green-700">Congratulations! Your bus pass has been generated and is ready to download.</p>
          </div>
        </div>
        {error && <div className="mb-4 text-red-600">{error}</div>}
        <Button onClick={handleDownload} size="lg" className="w-full" disabled={downloadCount >= 2}>
          <Download className="size-5 mr-2" />
          Download Bus Pass ({2 - downloadCount} left)
        </Button>
        {validUntil && (
          <div className="mt-4 text-green-700">Expiry Date: {new Date(validUntil).toLocaleDateString()}</div>
        )}
      </div>

      {/* Pass Preview */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl mb-4">Pass Details</h3>
        
        <div className="border-2 border-gray-300 rounded-lg p-6 bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h4 className="text-2xl mb-1">Smart Pass</h4>
              <p className="text-sm text-gray-600">Multi-Level Bus Pass System</p>
            </div>
            <div className="bg-white p-3 rounded-lg border-2 border-gray-300">
              <QrCode className="size-16" />
              <p className="text-xs text-center mt-1">QR Code</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-600">Student Name</p>
                <p className="text-lg">{application.personalDetails.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Application ID</p>
                <p className="text-lg">{application.applicationId}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Pass Type</p>
                <p className="text-lg capitalize">{application.passType}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-600">Route</p>
                <p className="text-lg">{application.route.from} → {application.route.to}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Route Number</p>
                <p className="text-lg">{application.route.routeNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Valid From</p>
                <p className="text-lg">{new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-300">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Verified & Approved</span>
              </div>
              <span className="text-gray-600">Issue Date: {new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="mb-2">Important Instructions:</h4>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• Keep your pass with you during travel</li>
            <li>• Show the pass to conductor when requested</li>
            <li>• Pass is non-transferable</li>
            <li>• Valid only for the specified route</li>
            <li>• Report immediately if lost or damaged</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default StudentDownload;
