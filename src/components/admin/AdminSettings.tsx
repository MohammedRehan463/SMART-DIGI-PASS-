import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { UserPlus, Shield, GraduationCap, Key, History, Users } from 'lucide-react';
import { Button } from '../ui/button';
import CreateUserModal from './CreateUserModal';
import ChangePasswordModal from './ChangePasswordModal';

interface Staff {
  _id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface LoginHistoryEntry {
  _id: string;
  userId: { name: string; email: string; role: string };
  loginTime: string;
  ipAddress: string;
  deviceInfo?: { browser?: string; os?: string };
  loginMethod: string;
}

export default function AdminSettings() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>([]);
  const [showCreatePrincipal, setShowCreatePrincipal] = useState(false);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [activeView, setActiveView] = useState<'staff' | 'history'>('staff');

  useEffect(() => {
    fetchStaff();
    fetchLoginHistory();
  }, []);

  const fetchStaff = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/college-staff', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setStaff(data.staff);
      }
    } catch (error) {
      console.error('Failed to fetch staff:', error);
    }
  };

  const fetchLoginHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/login-history?limit=50', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setLoginHistory(data.history);
      }
    } catch (error) {
      console.error('Failed to fetch login history:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Account Management</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <Button 
            onClick={() => setShowCreatePrincipal(true)} 
            className="flex items-center justify-center gap-2 h-auto py-4"
            size="lg"
          >
            <GraduationCap className="size-5" />
            <div className="text-left">
              <div className="font-semibold">Create Principal</div>
              <div className="text-xs opacity-90">Add principal account</div>
            </div>
          </Button>
          <Button 
            onClick={() => setShowCreateAdmin(true)} 
            variant="outline" 
            className="flex items-center justify-center gap-2 h-auto py-4"
            size="lg"
          >
            <Shield className="size-5" />
            <div className="text-left">
              <div className="font-semibold">Create Admin</div>
              <div className="text-xs opacity-90">Add admin account</div>
            </div>
          </Button>
          <Button 
            onClick={() => setShowChangePassword(true)} 
            variant="outline" 
            className="flex items-center justify-center gap-2 h-auto py-4"
            size="lg"
          >
            <Key className="size-5" />
            <div className="text-left">
              <div className="font-semibold">Change Password</div>
              <div className="text-xs opacity-90">Update your password</div>
            </div>
          </Button>
        </div>
      </Card>

      {/* View Toggle */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setActiveView('staff')}
          className={`px-4 py-2 font-medium flex items-center gap-2 ${
            activeView === 'staff'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Users className="size-4" />
          College Staff ({staff.length})
        </button>
        <button
          onClick={() => setActiveView('history')}
          className={`px-4 py-2 font-medium flex items-center gap-2 ${
            activeView === 'history'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <History className="size-4" />
          Login History ({loginHistory.length})
        </button>
      </div>

      {/* Staff List */}
      {activeView === 'staff' && (
        <div className="grid gap-4">
          {staff.length === 0 ? (
            <Card className="p-8 text-center text-gray-500">
              No staff members found
            </Card>
          ) : (
            staff.map((member) => (
              <Card key={member._id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      member.role === 'principal' ? 'bg-purple-100' : 'bg-blue-100'
                    }`}>
                      {member.role === 'principal' ? (
                        <GraduationCap className="size-5 text-purple-600" />
                      ) : (
                        <Shield className="size-5 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{member.name}</h3>
                      <p className="text-sm text-gray-600">{member.email}</p>
                      <p className="text-sm text-gray-500">{member.mobile}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      member.role === 'principal'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      Added {formatDate(member.createdAt)}
                    </p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Login History */}
      {activeView === 'history' && (
        <div className="space-y-2">
          {loginHistory.length === 0 ? (
            <Card className="p-8 text-center text-gray-500">
              No login history found
            </Card>
          ) : (
            loginHistory.map((entry) => (
              <Card key={entry._id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-gray-900">{entry.userId.name}</h4>
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full">
                        {entry.userId.role}
                      </span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        entry.loginMethod === 'otp'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {entry.loginMethod.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{entry.userId.email}</p>
                    <div className="flex gap-4 mt-1 text-xs text-gray-500">
                      <span>📅 {formatDate(entry.loginTime)}</span>
                      {entry.ipAddress && <span>🌐 {entry.ipAddress}</span>}
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Modals */}
      <CreateUserModal
        isOpen={showCreatePrincipal}
        onClose={() => setShowCreatePrincipal(false)}
        userType="principal"
        onSuccess={() => {
          fetchStaff();
        }}
      />
      <CreateUserModal
        isOpen={showCreateAdmin}
        onClose={() => setShowCreateAdmin(false)}
        userType="admin"
        onSuccess={() => {
          fetchStaff();
        }}
      />
      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
    </div>
  );
}
