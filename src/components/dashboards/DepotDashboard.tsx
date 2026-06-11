import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Bus, LogOut, FileCheck, CreditCard, Download, Settings } from 'lucide-react';
import PassGenerator from '../depot/PassGenerator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import ChangePasswordModal from '../admin/ChangePasswordModal';

interface DepotDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function DepotDashboard({ user, onLogout }: DepotDashboardProps) {
  const [stats, setStats] = useState({ 
    newApplications: 0, 
    paymentRequested: 0, 
    paymentCompleted: 0, 
    passGenerated: 0,
    totalRevenue: 0
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/depot/statistics', {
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
                <h1 className="text-gray-900 text-lg sm:text-xl">Depot Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome, {user.name || 'Depot Officer'}</p>
              </div>
            </div>
            <Button variant="outline" onClick={onLogout} className="w-full sm:w-auto">
              <LogOut className="size-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">New Applications</p>
                <p className="text-2xl font-bold text-gray-900">{stats.newApplications}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <FileCheck className="size-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Payment Requested</p>
                <p className="text-2xl font-bold text-gray-900">{stats.paymentRequested}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <CreditCard className="size-6 text-orange-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Payment Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.paymentCompleted}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <FileCheck className="size-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Passes Generated</p>
                <p className="text-2xl font-bold text-gray-900">{stats.passGenerated}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Download className="size-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{stats.totalRevenue}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <CreditCard className="size-6 text-green-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Applications List with API Integration */}
        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="flex flex-col sm:flex-row w-full gap-2 sm:gap-0 mb-4 sm:mb-6">
            <TabsTrigger value="applications" className="flex-1">Applications & Passes</TabsTrigger>
            <TabsTrigger value="settings" className="flex-1">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="applications">
            <Card className="p-4 sm:p-6">
              {/* PassGenerator now allows uploading passes after payment. */}
              <p className="mb-4 text-gray-700">After payment is completed, upload the pass for each student. Students will be able to download their pass once uploaded.</p>
              <PassGenerator onUpdate={handleUpdate} />
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card className="p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Depot Settings</h2>
              <div className="grid gap-4 max-w-md">
                <Button 
                  onClick={() => setShowPasswordModal(true)}
                  variant="outline"
                  size="lg"
                  className="w-full justify-start h-auto py-4"
                >
                  <Settings className="size-5 mr-3" />
                  <div className="text-left">
                    <div className="font-semibold">Change Password</div>
                    <div className="text-sm text-gray-500">Update your account password</div>
                  </div>
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Change Password Modal */}
        {showPasswordModal && (
          <ChangePasswordModal
            isOpen={showPasswordModal}
            onClose={() => setShowPasswordModal(false)}
            apiEndpoint="http://localhost:5000/api/depot/change-password"
          />
        )}
      </main>
    </div>
  );
}
