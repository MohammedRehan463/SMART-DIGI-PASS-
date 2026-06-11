import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Bus, LogOut, FileText, Clock, Download, CreditCard } from 'lucide-react';
import ApplicationForm from '../student/ApplicationForm';
import ApplicationStatus from '../student/ApplicationStatus';
import StudentPayment from '../student/StudentPayment';
import StudentDownload from '../student/StudentDownload';
import StudentWelcomePage from '../student/StudentWelcomePage';

interface StudentDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [application, setApplication] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('apply');

  useEffect(() => {
    fetchApplication();
  }, [user.id]);

  const fetchApplication = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/student/application', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setApplication(data.application);
      }
    } catch (error) {
      console.error('Failed to fetch application:', error);
    }
  };

  const refreshApplication = () => {
    fetchApplication();
  };

  const isExpiringSoon = (validUntil: string) => {
    if (!validUntil) return false;
    const daysLeft = Math.ceil((new Date(validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysLeft <= 7 && daysLeft >= 0;
  };

  const isExpired = (validUntil: string) => {
    if (!validUntil) return false;
    return new Date(validUntil) < new Date();
  };

  const getDaysLeft = (validUntil: string) => {
    if (!validUntil) return null;
    const days = Math.ceil((new Date(validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const handleRenew = async () => {
    if (!application || !isExpired(application.validUntil)) {
      alert('Pass is still active or in processing. You can renew only after your pass is expired.');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:5000/api/student/application/mark-for-renewal', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setApplication(null);
      setActiveTab('apply');
    } catch (error) {
      console.error('Failed to initiate renewal:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <Bus className="size-8 text-blue-600" />
              <div>
                <h1 className="text-gray-900 text-lg sm:text-xl">Student Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome, {user.name}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onLogout} className="w-full sm:w-auto">
                <LogOut className="size-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
            <TabsTrigger value="apply">
              <FileText className="size-4 mr-2" />
              Apply
            </TabsTrigger>
            <TabsTrigger value="status">
              <Clock className="size-4 mr-2" />
              Status
            </TabsTrigger>
            <TabsTrigger value="payment" disabled={!application || application.status !== 'payment_requested'}>
              <CreditCard className="size-4 mr-2" />
              Payment
            </TabsTrigger>
            <TabsTrigger
              value="download"
              disabled={
                !application ||
                !['pass_ready', 'pass_downloaded'].includes(application.status) ||
                (application.downloadCount !== undefined && application.downloadCount >= 2)
              }
            >
              <Download className="size-4 mr-2" />
              Download
            </TabsTrigger>
            <TabsTrigger value="history">
              <FileText className="size-4 mr-2" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="apply">
            {!application || application.status === 'pass_ready' ? (
              <ApplicationForm 
                onSubmit={() => {
                  refreshApplication();
                  setActiveTab('status');
                }}
                onCancel={() => {}}
              />
            ) : (
              <Card className="p-4 sm:p-8">
                <div className="text-center">
                  <FileText className="size-12 sm:size-16 text-green-600 mx-auto mb-4" />
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Application Already Submitted</h2>
                  <p className="text-gray-600 mb-4 sm:mb-6">
                    {application.status === 'pass_downloaded'
                      ? 'Your pass has been downloaded. You can check your status here.'
                      : 'Your application is currently being processed. Check the Status tab for updates.'}
                  </p>
                  <p className="text-sm text-gray-500">
                    Application ID: <span className="font-mono font-semibold">{application.applicationId}</span>
                  </p>
                  <Button 
                    className="mt-4 sm:mt-6 w-full sm:w-auto mr-2"
                    onClick={() => setActiveTab('status')}
                  >
                    View Status
                  </Button>
                  {application && (
                    <span className="relative group">
                      <Button
                        className="mt-4 sm:mt-6 w-full sm:w-auto"
                        variant="outline"
                        onClick={handleRenew}
                        disabled={!isExpired(application.validUntil)}
                      >
                        Renew
                      </Button>
                      {!isExpired(application.validUntil) && (
                        <span className="absolute left-1/2 -translate-x-1/2 mt-2 px-2 py-1 text-xs bg-gray-800 text-white rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                          You can renew only after your pass is expired
                        </span>
                      )}
                    </span>
                  )}
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="status">
            <ApplicationStatus 
              application={application}
              onRefresh={refreshApplication}
            />
          </TabsContent>

          <TabsContent value="payment">
            {application && (
              <StudentPayment 
                application={application}
                onPaymentComplete={() => {
                  refreshApplication();
                  setActiveTab('status');
                }}
              />
            )}
          </TabsContent>

          <TabsContent value="download">
            {application && (
              <StudentDownload application={application} onDownloadComplete={refreshApplication} />
            )}
          </TabsContent>

          <TabsContent value="history">
            <StudentPassHistory user={user} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Add StudentPassHistory component
function StudentPassHistory({ user }: { user: any }) {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function fetchHistory() {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/student/applications', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) setHistory(data.applications);
      } catch (e) {}
      setLoading(false);
    }
    fetchHistory();
  }, [user.id]);
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl mb-6">Pass History</h2>
      {loading ? (
        <div>Loading...</div>
      ) : history.length === 0 ? (
        <div>No pass history found.</div>
      ) : (
        <table className="w-full bg-white rounded-lg shadow">
          <thead>
            <tr>
              <th className="p-3 text-left">Pass Type</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Amount Paid</th>
              <th className="p-3 text-left">Validity</th>
              <th className="p-3 text-left">Applied On</th>
            </tr>
          </thead>
          <tbody>
            {history.map((app) => (
              <tr key={app._id}>
                <td className="p-3">{app.passType || 'N/A'}</td>
                <td className="p-3 capitalize">{app.status.replace(/_/g, ' ')}</td>
                <td className="p-3">{app.payment?.amount || 'N/A'}</td>
                <td className="p-3">{app.validUntil ? new Date(app.validUntil).toLocaleDateString() : 'N/A'}</td>
                <td className="p-3">{app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
