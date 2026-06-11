import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Bus, FileText, CheckCircle, Stamp, LogOut, Menu, X, Home, Send } from 'lucide-react';
import { Button } from './ui/button';
import AdminApplicationsList from './admin/AdminApplicationsList';
import AdminApplicationDetail from './admin/AdminApplicationDetail';
import AdminStampModule from './admin/AdminStampModule';

interface AdminDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/applications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setApplications(data.applications);
      } else {
        setError(data.message || 'Failed to fetch applications');
      }
    } catch (err) {
      setError('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      onLogout();
      navigate('/login');
    }
  };

  const submittedApps = applications.filter(app => app.status === 'submitted');
  const principalApps = applications.filter(app => app.status === 'principal_signed');
  const sentToPrincipal = applications.filter(app => app.status === 'sent_to_principal');
  const stampedApps = applications.filter(app => app.status === 'stamp_added');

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
              <h1 className="text-xl">Admin Dashboard</h1>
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
              to="/admin"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <Home className="size-5" />
              <span>Overview</span>
            </Link>
            <Link
              to="/admin/pending"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <FileText className="size-5" />
              <span>Pending Applications</span>
              {submittedApps.length > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {submittedApps.length}
                </span>
              )}
            </Link>
            <Link
              to="/admin/approved"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <CheckCircle className="size-5" />
              <span>Sent to Principal</span>
              {sentToPrincipal.length > 0 && (
                <span className="ml-auto bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                  {sentToPrincipal.length}
                </span>
              )}
            </Link>
            <Link
              to="/admin/signed"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <Stamp className="size-5" />
              <span>Add Stamp</span>
              {principalApps.length > 0 && (
                <span className="ml-auto bg-purple-500 text-white text-xs px-2 py-1 rounded-full">
                  {principalApps.length}
                </span>
              )}
            </Link>
            <Link
              to="/admin/stamped"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600"
              onClick={() => setSidebarOpen(false)}
            >
              <Send className="size-5" />
              <span>Forward to Depot</span>
              {stampedApps.length > 0 && (
                <span className="ml-auto bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                  {stampedApps.length}
                </span>
              )}
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading applications...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<AdminOverview applications={applications} />} />
              <Route path="/pending" element={<AdminApplicationsList applications={submittedApps} status="submitted" onUpdate={fetchApplications} />} />
              <Route path="/approved" element={<AdminApplicationsList applications={sentToPrincipal} status="sent_to_principal" onUpdate={fetchApplications} />} />
              <Route path="/signed" element={<AdminApplicationsList applications={principalApps} status="principal_signed" onUpdate={fetchApplications} />} />
              <Route path="/stamped" element={<AdminApplicationsList applications={stampedApps} status="stamp_added" onUpdate={fetchApplications} />} />
              <Route path="/application/:id" element={<AdminApplicationDetail onUpdate={fetchApplications} />} />
              <Route path="/stamp/:id" element={<AdminStampModule onUpdate={fetchApplications} />} />
            </Routes>
          )}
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

function AdminOverview({ applications }: { applications: any[] }) {
  const stats = {
    total: applications.length,
    submitted: applications.filter(app => app.status === 'submitted').length,
    approved: applications.filter(app => app.status === 'admin_approved').length,
    sentToPrincipal: applications.filter(app => app.status === 'sent_to_principal').length,
    principalSigned: applications.filter(app => app.status === 'principal_signed').length,
    stampAdded: applications.filter(app => app.status === 'stamp_added').length,
    sentToDepot: applications.filter(app => app.status === 'sent_to_depot').length,
    completed: applications.filter(app => app.status === 'pass_ready').length
  };

  return (
    <div className="max-w-6xl">
      <h2 className="text-3xl mb-6">Admin Overview</h2>

      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">Total Applications</h3>
          <p className="text-3xl text-blue-600">{stats.total}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">Pending Review</h3>
          <p className="text-3xl text-orange-600">{stats.submitted}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">With Principal</h3>
          <p className="text-3xl text-purple-600">{stats.sentToPrincipal}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">Completed</h3>
          <p className="text-3xl text-green-600">{stats.completed}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl mb-4">Workflow Status</h3>
        <div className="space-y-3">
          <WorkflowStatus label="New Submissions" count={stats.submitted} color="red" />
          <WorkflowStatus label="Sent to Principal" count={stats.sentToPrincipal} color="blue" />
          <WorkflowStatus label="Awaiting Stamp" count={stats.principalSigned} color="purple" />
          <WorkflowStatus label="Ready for Depot" count={stats.stampAdded} color="green" />
          <WorkflowStatus label="With Depot" count={stats.sentToDepot} color="indigo" />
          <WorkflowStatus label="Pass Generated" count={stats.completed} color="emerald" />
        </div>
      </div>
    </div>
  );
}

function WorkflowStatus({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <span className="text-gray-700">{label}</span>
      <span className={`px-3 py-1 rounded-full bg-${color}-100 text-${color}-700`}>
        {count}
      </span>
    </div>
  );
}
