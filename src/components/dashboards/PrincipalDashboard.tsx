import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Bus, LogOut, FileText, CheckCircle } from 'lucide-react';
import PrincipalChangePassword from '../principal/PrincipalChangePassword';
import PrincipalApplicationsList from '../principal/PrincipalApplicationsList';

interface PrincipalDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function PrincipalDashboard({ user, onLogout }: PrincipalDashboardProps) {
  const [stats, setStats] = useState({ pendingSignature: 0, signed: 0, total: 0 });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showChangePassword, setShowChangePassword] = useState(false);

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/principal/statistics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setStats(data.statistics);
      }
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    }
  };

  const handleUpdate = () => {
    setRefreshTrigger(prev => prev + 1);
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
                <h1 className="text-gray-900 text-lg sm:text-xl">Principal Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome, {user.name || 'Principal'}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowChangePassword(true)}>
                Settings
              </Button>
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
        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Applications</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <FileText className="size-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Signature</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingSignature}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <FileText className="size-6 text-orange-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Signed Applications</p>
                <p className="text-2xl font-bold text-gray-900">{stats.signed}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="size-6 text-green-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Applications List */}
        <PrincipalApplicationsList onUpdate={handleUpdate} />
        {showChangePassword && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-4 max-w-lg w-full relative">
              <Button variant="outline" size="sm" className="absolute top-2 right-2" onClick={() => setShowChangePassword(false)}>
                Close
              </Button>
              <div className="mt-4">
                {/* Change Password Component */}
                <PrincipalChangePassword onPasswordChange={() => setShowChangePassword(false)} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
