import { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, Send, FileText, Clock, User } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import AdminApplicationDetail from './AdminApplicationDetail';

interface Application {
  _id: string;
  applicationId: string;
  userId: {
    name: string;
    email: string;
    mobile: string;
  };
  personalDetails: {
    fullName: string;
    email: string;
    mobile: string;
  };
  collegeDetails: {
    collegeName: string;
    courseYear: string;
    studentId: string;
  };
  route: {
    from: string;
    to: string;
  };
  passType: string;
  status: string;
  submittedAt: string;
}

export default function AdminApplicationsList() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const url = filter === 'all' 
        ? 'http://localhost:5000/api/admin/applications'
        : `http://localhost:5000/api/admin/applications?status=${filter}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setApplications(data.applications);
      } else {
        setError(data.message || 'Failed to fetch applications');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (applicationId: string) => {
    if (!confirm('Are you sure you want to approve this application?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/application/${applicationId}/approve`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        alert('Application approved successfully!');
        fetchApplications();
      } else {
        alert(data.message || 'Failed to approve application');
      }
    } catch (error) {
      console.error('Approve error:', error);
      alert('Failed to approve application');
    }
  };

  const handleReject = async (applicationId: string) => {
    const reason = prompt('Please enter rejection reason:');
    if (!reason) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/application/${applicationId}/reject`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason })
      });

      const data = await response.json();

      if (data.success) {
        alert('Application rejected');
        fetchApplications();
      } else {
        alert(data.message || 'Failed to reject application');
      }
    } catch (error) {
      console.error('Reject error:', error);
      alert('Failed to reject application');
    }
  };

  const handleSendToPrincipal = async (applicationId: string) => {
    if (!confirm('Send this application to Principal for signature?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/application/${applicationId}/send-to-principal`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        alert('Application sent to Principal!');
        fetchApplications();
      } else {
        alert(data.message || 'Failed to send to principal');
      }
    } catch (error) {
      console.error('Send error:', error);
      alert('Failed to send to principal');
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

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      'submitted': 'Submitted',
      'admin_approved': 'Admin Approved',
      'sent_to_principal': 'Sent to Principal',
      'principal_signed': 'Principal Signed',
      'stamp_added': 'Stamp Added',
      'sent_to_depot': 'Sent to Depot',
      'payment_requested': 'Payment Requested',
      'paid': 'Paid',
      'pass_ready': 'Pass Ready',
      'rejected': 'Rejected'
    };
    return labels[status] || status;
  };

  if (selectedApp) {
    return (
      <AdminApplicationDetail
        application={selectedApp}
        onBack={() => {
          setSelectedApp(null);
          fetchApplications();
        }}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendToPrincipal={handleSendToPrincipal}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Applications</h2>
          <p className="text-gray-600">Review and manage student applications</p>
        </div>
        <Button onClick={fetchApplications} variant="outline">
          Refresh
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('submitted')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'submitted'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            New Submissions
          </button>
          <button
            onClick={() => setFilter('admin_approved')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'admin_approved'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('sent_to_principal')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'sent_to_principal'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            With Principal
          </button>
          <button
            onClick={() => setFilter('principal_signed')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'principal_signed'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Need Stamp
          </button>
          <button
            onClick={() => setFilter('stamp_added')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'stamp_added'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Ready for Depot
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'rejected'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Rejected
          </button>
        </div>
      </Card>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading applications...</p>
        </div>
      )}

      {!loading && applications.length === 0 && (
        <Card className="p-12 text-center">
          <FileText className="size-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Applications Found</h3>
          <p className="text-gray-600">There are no applications matching the selected filter.</p>
        </Card>
      )}

      {!loading && applications.length > 0 && (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app._id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="size-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="size-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {app.personalDetails?.fullName || app.userId?.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {app.applicationId}
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">College</p>
                      <p className="text-sm font-medium text-gray-800">
                        {app.collegeDetails?.collegeName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Route</p>
                      <p className="text-sm font-medium text-gray-800">
                        {app.route?.from} → {app.route?.to}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Pass Type</p>
                      <p className="text-sm font-medium text-gray-800 capitalize">
                        {app.passType}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="size-4" />
                      {new Date(app.submittedAt).toLocaleDateString()}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                      {getStatusLabel(app.status)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedApp(app)}
                  >
                    <Eye className="size-4 mr-1" />
                    View
                  </Button>

                  {app.status === 'submitted' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(app._id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="size-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(app._id)}
                      >
                        <XCircle className="size-4 mr-1" />
                        Reject
                      </Button>
                    </>
                  )}

                  {app.status === 'admin_approved' && (
                    <Button
                      size="sm"
                      onClick={() => handleSendToPrincipal(app._id)}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Send className="size-4 mr-1" />
                      Send to Principal
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
