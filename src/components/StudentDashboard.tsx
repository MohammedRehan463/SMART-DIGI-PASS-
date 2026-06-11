import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Bus, FileText, CreditCard, Download, LogOut, Menu, X, User, Home } from 'lucide-react';
import { Button } from './ui/button';
import StudentApplicationForm from './student/StudentApplicationForm';
import StudentStatus from './student/StudentStatus';
import StudentPayment from './student/StudentPayment';
import StudentDownload from './student/StudentDownload';

interface StudentDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [application, setApplication] = useState<any>(null);

  useEffect(() => {
    // Load student's application if exists
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const studentApp = applications.find((app: any) => app.userId === user.id);
    setApplication(studentApp);
  }, [user.id]);

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      onLogout();
      navigate('/login');
    }
  };

  const refreshApplication = () => {
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const studentApp = applications.find((app: any) => app.userId === user.id);
    setApplication(studentApp);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              {sidebarOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
            <Bus className="size-8 text-blue-600" />
            <div>
              <h1 className="text-xl">Student Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="size-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`
            fixed lg:sticky top-[73px] left-0 h-[calc(100vh-73px)] bg-white shadow-lg
            w-64 transform transition-transform duration-200 ease-in-out z-30
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          <nav className="p-4 space-y-2">
            <Link
              to="/student"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <Home className="size-5" />
              <span>Overview</span>
            </Link>
            <Link
              to="/student/apply"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <FileText className="size-5" />
              <span>Apply for Pass</span>
            </Link>
            <Link
              to="/student/status"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <User className="size-5" />
              <span>Application Status</span>
            </Link>
            {application && application.payment?.required && (
              <Link
                to="/student/payment"
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
                onClick={() => setSidebarOpen(false)}
              >
                <CreditCard className="size-5" />
                <span>Payment</span>
                {application.payment?.status === 'pending' && (
                  <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    Due
                  </span>
                )}
              </Link>
            )}
            {application &&
              ['pass_ready', 'pass_downloaded'].includes(application.status) &&
              (application.downloadCount === undefined || application.downloadCount < 2) && (
                <Link
                  to="/student/download"
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
                  onClick={() => setSidebarOpen(false)}
                >
                  <Download className="size-5" />
                  <span>Download Pass</span>
                </Link>
            )}
            <Link
              to="/student/history"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <FileText className="size-5" />
              <span>Pass History</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Routes>
            <Route path="/" element={<StudentOverview application={application} user={user} />} />
            <Route path="/apply" element={<StudentApplicationForm user={user} onSubmit={refreshApplication} />} />
            <Route path="/status" element={<StudentStatus application={application} />} />
            <Route path="/payment" element={<StudentPayment application={application} onPaymentComplete={refreshApplication} />} />
            <Route path="/download" element={<StudentDownload application={application} />} />
            <Route path="/history" element={<StudentPassHistory user={user} />} />
          </Routes>
        </main>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

function StudentOverview({ application, user }: { application: any; user: any }) {
  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl mb-6">Welcome, {user.name}!</h2>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600">Application Status</h3>
            <FileText className="size-6 text-blue-600" />
          </div>
          <p className="text-2xl">
            {application ? (
              <span className="capitalize">{application.status.replace(/_/g, ' ')}</span>
            ) : (
              'Not Applied'
            )}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600">Payment Status</h3>
            <CreditCard className="size-6 text-green-600" />
          </div>
          <p className="text-2xl capitalize">
            {application?.payment?.status || 'N/A'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600">Pass Type</h3>
            <Bus className="size-6 text-purple-600" />
          </div>
          <p className="text-2xl capitalize">
            {application?.passType || 'N/A'}
          </p>
        </div>
      </div>

      {!application && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-xl mb-3">Get Started</h3>
          <p className="text-gray-700 mb-4">
            You haven't applied for a bus pass yet. Click the button below to start your application.
          </p>
          <Link to="/student/apply">
            <Button>Apply for Pass</Button>
          </Link>
        </div>
      )}

      {application && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl mb-4">Application Progress</h3>
          <div className="space-y-4">
            <StatusStep
              title="Application Submitted"
              completed={true}
              current={application.status === 'submitted'}
            />
            <StatusStep
              title="Admin Verification"
              completed={['admin_approved', 'sent_to_principal', 'principal_signed', 'stamp_added', 'sent_to_depot', 'payment_requested', 'paid', 'pass_ready'].includes(application.status)}
              current={application.status === 'submitted'}
            />
            <StatusStep
              title="Principal Signature"
              completed={['principal_signed', 'stamp_added', 'sent_to_depot', 'payment_requested', 'paid', 'pass_ready'].includes(application.status)}
              current={application.status === 'sent_to_principal'}
            />
            <StatusStep
              title="Admin Stamp"
              completed={['stamp_added', 'sent_to_depot', 'payment_requested', 'paid', 'pass_ready'].includes(application.status)}
              current={application.status === 'principal_signed'}
            />
            <StatusStep
              title="Depot Verification"
              completed={['payment_requested', 'paid', 'pass_ready'].includes(application.status)}
              current={application.status === 'sent_to_depot'}
            />
            <StatusStep
              title="Payment"
              completed={['paid', 'pass_ready'].includes(application.status)}
              current={application.status === 'payment_requested'}
            />
            <StatusStep
              title="Pass Ready"
              completed={application.status === 'pass_ready'}
              current={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function StatusStep({ title, completed, current }: { title: string; completed: boolean; current: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`
          w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
          ${completed ? 'bg-green-500 text-white' : current ? 'bg-blue-500 text-white' : 'bg-gray-200'}
        `}
      >
        {completed && '✓'}
      </div>
      <span className={completed ? 'text-green-700' : current ? 'text-blue-700' : 'text-gray-500'}>
        {title}
      </span>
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
        const res = await fetch(`/api/student/applications`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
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
                <td className="p-3">{app.validity ? new Date(app.validity).toLocaleDateString() : 'N/A'}</td>
                <td className="p-3">{app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
