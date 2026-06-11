import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Bus, LogOut, FileCheck, Stamp, Send, Settings } from 'lucide-react';
import AdminApplicationsList from '../admin/AdminApplicationsList';
import AdminSettings from '../admin/AdminSettings';

function RegisteredStudentsList() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [yearFilter, setYearFilter] = useState<string>('all');
  const token = localStorage.getItem('token');

  useEffect(() => {
    async function fetchStudents() {
      setLoading(true);
      try {
        const response = await fetch('http://localhost:5000/api/admin/registered-students', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) setStudents(data.students);
      } catch (err) {
        setStudents([]);
      }
      setLoading(false);
    }
    fetchStudents();
  }, [token]);

  function normalizeYear(year: string): string {
    if (!year) return '-';
    const y = year.trim().toLowerCase();
    // Match direct year numbers and common phrases
    if (["1", "1st", "first", "first year", "one", "year 1", "yr 1"].includes(y)) return "1st Year";
    if (["2", "2nd", "second", "second year", "two", "year 2", "yr 2"].includes(y)) return "2nd Year";
    if (["3", "3rd", "third", "third year", "three", "year 3", "yr 3"].includes(y)) return "3rd Year";
    if (["4", "4th", "fourth", "fourth year", "four", "year 4", "yr 4"].includes(y)) return "4th Year";

    // Match formats like 'b.tech 1st year', 'btech 2nd year', etc.
    if (/1(st)?\s*year/.test(y)) return "1st Year";
    if (/2(nd)?\s*year/.test(y)) return "2nd Year";
    if (/3(rd)?\s*year/.test(y)) return "3rd Year";
    if (/4(th)?\s*year/.test(y)) return "4th Year";

    // Match formats like 'b.tech first year', 'btech second year', etc.
    if (/first\s*year/.test(y)) return "1st Year";
    if (/second\s*year/.test(y)) return "2nd Year";
    if (/third\s*year/.test(y)) return "3rd Year";
    if (/fourth\s*year/.test(y)) return "4th Year";

    // Match formats like 'b.tech 1', 'btech 2', etc.
    if (/\b1\b/.test(y)) return "1st Year";
    if (/\b2\b/.test(y)) return "2nd Year";
    if (/\b3\b/.test(y)) return "3rd Year";
    if (/\b4\b/.test(y)) return "4th Year";

    return '-';
  }


  // Always show all year filters
  const allYearFilters = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

  // Filter students by normalized year
  const filteredStudents = yearFilter === 'all'
    ? students
    : students.filter(s => normalizeYear(s.courseYear) === yearFilter);

  return (
    <div className="mt-4">
      <h2 className="text-lg font-semibold mb-2">Registered Students</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          className={`px-3 py-1 rounded ${yearFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setYearFilter('all')}
        >
          All
        </button>
        {allYearFilters.map((year, idx) => (
          <button
            key={idx}
            className={`px-3 py-1 rounded ${yearFilter === year ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            onClick={() => setYearFilter(year)}
          >
            {year}
          </button>
        ))}
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="min-w-full bg-white border">
          <thead>
            <tr>
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Email</th>
              <th className="border px-2 py-1">Mobile</th>
              <th className="border px-2 py-1">Roll No</th>
              <th className="border px-2 py-1">Year</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student, idx) => (
              <tr key={idx}>
                <td className="border px-2 py-1">{student.name}</td>
                <td className="border px-2 py-1">{student.email}</td>
                <td className="border px-2 py-1">{student.mobile}</td>
                <td className="border px-2 py-1">{student.rollno || '-'}</td>
                <td className="border px-2 py-1">{normalizeYear(student.courseYear)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

interface AdminDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, signed: 0, readyForDepot: 0, sentToDepot: 0, rejected: 0 });
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/statistics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        const statsMap: { [key: string]: number } = {};
        data.statistics.forEach((stat: any) => {
          statsMap[stat._id] = stat.count;
        });

        setStats({
          total: data.totalApplications,
          pending: statsMap['submitted'] || 0,
          approved: statsMap['admin_approved'] || 0,
          signed: statsMap['principal_signed'] || 0,
          readyForDepot: statsMap['stamp_added'] || 0,
          sentToDepot: statsMap['sent_to_depot'] || 0,
          rejected: statsMap['rejected'] || 0
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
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
                <h1 className="text-gray-900 text-lg sm:text-xl">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome, {user.name || 'Admin'}</p>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Applications</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <FileCheck className="size-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <FileCheck className="size-6 text-orange-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Send className="size-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Principal Signed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.signed}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Stamp className="size-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Ready for Depot</p>
                <p className="text-2xl font-bold text-gray-900">{stats.readyForDepot}</p>
              </div>
              <div className="bg-teal-100 p-3 rounded-full">
                <Stamp className="size-6 text-teal-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Sent to Depot</p>
                <p className="text-2xl font-bold text-gray-900">{stats.sentToDepot}</p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-full">
                <Send className="size-6 text-indigo-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <FileCheck className="size-6 text-red-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Applications List */}
        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="flex flex-col sm:flex-row w-full gap-2 sm:gap-0">
            <TabsTrigger value="applications" className="flex-1">Applications</TabsTrigger>
            <TabsTrigger value="students" className="flex-1">Registered Students</TabsTrigger>
            <TabsTrigger value="settings" className="flex-1 flex items-center justify-center">
              <Settings className="size-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="mt-4 sm:mt-6">
            <AdminApplicationsList />
          </TabsContent>

          <TabsContent value="students" className="mt-4 sm:mt-6">
            <RegisteredStudentsList />
          </TabsContent>

          <TabsContent value="settings" className="mt-4 sm:mt-6">
            <AdminSettings />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
