import { useState, useEffect } from 'react';
import { Bus, CheckCircle, XCircle, Eye, Mail, Phone, MapPin, FileText, LogOut, Building } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface MasterDepotAdminDashboardProps {
  user: any;
  onLogout: () => void;
}

interface DepotRequest {
  _id: string;
  depotName: string;
  depotCode: string;
  registrationNumber: string;
  transportAuthority: string;
  region: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  contactEmail: string;
  contactPhone: string;
  officerName: string;
  officerEmail: string;
  officerMobile: string;
  officerDesignation: string;
  officerEmployeeId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  rejectionReason?: string;
}

export default function MasterDepotAdminDashboard({ user, onLogout }: MasterDepotAdminDashboardProps) {
  const [requests, setRequests] = useState<DepotRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedRequest, setSelectedRequest] = useState<DepotRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const url = filter === 'all' 
        ? 'http://localhost:5000/api/master-depot/requests'
        : `http://localhost:5000/api/master-depot/requests?status=${filter}`;
        
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      setRequests([]);
    }
  };

  const handleApprove = async (requestId: string) => {
    if (!confirm('Are you sure you want to approve this depot registration? Login credentials will be sent to the officer email.')) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/master-depot/approve/${requestId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (data.success) {
        alert('Depot registration approved! Credentials have been sent to the officer email.');
        fetchRequests();
        setSelectedRequest(null);
      } else {
        alert(data.message || 'Failed to approve registration');
      }
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Failed to approve registration');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    if (!confirm('Are you sure you want to reject this depot registration?')) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/master-depot/reject/${requestId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason: rejectionReason })
      });
      const data = await response.json();
      
      if (data.success) {
        alert('Depot registration rejected.');
        fetchRequests();
        setSelectedRequest(null);
        setRejectionReason('');
      } else {
        alert(data.message || 'Failed to reject registration');
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Failed to reject registration');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const filteredRequests = filter === 'all' 
    ? requests 
    : requests.filter(r => r.status === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-green-600 rounded-lg p-2">
                <Bus className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Master Depot Admin</h1>
                <p className="text-sm text-gray-600">Manage Depot Registrations</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-600">{user.email}</p>
              </div>
              <Button onClick={onLogout} variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-800 font-medium">Pending</p>
                <p className="text-3xl font-bold text-yellow-900">
                  {requests.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <FileText className="h-10 w-10 text-yellow-600" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-800 font-medium">Approved</p>
                <p className="text-3xl font-bold text-green-900">
                  {requests.filter(r => r.status === 'approved').length}
                </p>
              </div>
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-800 font-medium">Rejected</p>
                <p className="text-3xl font-bold text-red-900">
                  {requests.filter(r => r.status === 'rejected').length}
                </p>
              </div>
              <XCircle className="h-10 w-10 text-red-600" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-800 font-medium">Total</p>
                <p className="text-3xl font-bold text-green-900">{requests.length}</p>
              </div>
              <Bus className="h-10 w-10 text-green-600" />
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              size="sm"
            >
              All ({requests.length})
            </Button>
            <Button
              variant={filter === 'pending' ? 'default' : 'outline'}
              onClick={() => setFilter('pending')}
              size="sm"
              className={filter === 'pending' ? 'bg-yellow-600' : ''}
            >
              Pending ({requests.filter(r => r.status === 'pending').length})
            </Button>
            <Button
              variant={filter === 'approved' ? 'default' : 'outline'}
              onClick={() => setFilter('approved')}
              size="sm"
              className={filter === 'approved' ? 'bg-green-600' : ''}
            >
              Approved ({requests.filter(r => r.status === 'approved').length})
            </Button>
            <Button
              variant={filter === 'rejected' ? 'default' : 'outline'}
              onClick={() => setFilter('rejected')}
              size="sm"
              className={filter === 'rejected' ? 'bg-red-600' : ''}
            >
              Rejected ({requests.filter(r => r.status === 'rejected').length})
            </Button>
          </div>
        </Card>

        {/* Requests List */}
        <div className="grid md:grid-cols-2 gap-6">
          {filteredRequests.map((request) => (
            <Card key={request._id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{request.depotName}</h3>
                  <p className="text-sm text-gray-600">Code: {request.depotCode}</p>
                </div>
                {getStatusBadge(request.status)}
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span>Reg: {request.registrationNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Building className="h-4 w-4 text-gray-500" />
                  <span>{request.transportAuthority} | {request.region}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span>{request.address.city}, {request.address.state}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span className="truncate">{request.officerEmail}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedRequest(request)}
                  className="flex-1"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
                {request.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleApprove(request._id)}
                      className="bg-green-600 hover:bg-green-700"
                      disabled={loading}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>

        {filteredRequests.length === 0 && (
          <Card className="p-12 text-center">
            <Bus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No depot registration requests found.</p>
          </Card>
        )}
      </div>

      {/* Detail Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedRequest.depotName}</h2>
                  <p className="text-gray-600">Depot Code: {selectedRequest.depotCode}</p>
                </div>
                {getStatusBadge(selectedRequest.status)}
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Depot Information</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                    <p><strong>Registration Number:</strong> {selectedRequest.registrationNumber}</p>
                    <p><strong>Transport Authority:</strong> {selectedRequest.transportAuthority}</p>
                    <p><strong>Region/District:</strong> {selectedRequest.region}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Address</h3>
                  <div className="bg-gray-50 p-4 rounded-lg text-sm">
                    <p>{selectedRequest.address.street}</p>
                    <p>{selectedRequest.address.city}, {selectedRequest.address.state} - {selectedRequest.address.pincode}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                    <p><strong>Email:</strong> {selectedRequest.contactEmail}</p>
                    <p><strong>Phone:</strong> {selectedRequest.contactPhone}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Officer Details</h3>
                  <div className="bg-green-50 p-4 rounded-lg space-y-2 text-sm">
                    <p><strong>Name:</strong> {selectedRequest.officerName}</p>
                    <p><strong>Email:</strong> {selectedRequest.officerEmail}</p>
                    <p><strong>Mobile:</strong> {selectedRequest.officerMobile}</p>
                    <p><strong>Designation:</strong> {selectedRequest.officerDesignation}</p>
                    <p><strong>Employee ID:</strong> {selectedRequest.officerEmployeeId}</p>
                  </div>
                </div>

                {selectedRequest.status === 'rejected' && selectedRequest.rejectionReason && (
                  <div>
                    <h3 className="font-semibold text-red-900 mb-2">Rejection Reason</h3>
                    <div className="bg-red-50 p-4 rounded-lg text-sm text-red-800">
                      <p>{selectedRequest.rejectionReason}</p>
                    </div>
                  </div>
                )}

                {selectedRequest.status === 'pending' && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Rejection Reason (Optional)</h3>
                    <textarea
                      className="w-full border rounded-lg p-3 text-sm"
                      rows={3}
                      placeholder="Enter reason for rejection..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedRequest(null);
                    setRejectionReason('');
                  }}
                  className="flex-1"
                >
                  Close
                </Button>
                {selectedRequest.status === 'pending' && (
                  <>
                    <Button
                      onClick={() => handleReject(selectedRequest._id)}
                      className="flex-1 bg-red-600 hover:bg-red-700"
                      disabled={loading}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      {loading ? 'Rejecting...' : 'Reject'}
                    </Button>
                    <Button
                      onClick={() => handleApprove(selectedRequest._id)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      disabled={loading}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {loading ? 'Approving...' : 'Approve & Send Credentials'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
