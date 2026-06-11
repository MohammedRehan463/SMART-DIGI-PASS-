import { Bus, FileText } from 'lucide-react';
import { Button } from '../ui/button';

interface StudentWelcomePageProps {
  user: any;
  application: any;
  onApplyClick: () => void;
  onLogout: () => void;
}

export default function StudentWelcomePage({ user, application, onApplyClick, onLogout }: StudentWelcomePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 flex flex-col">
      <div className="max-w-5xl mx-auto py-8 w-full flex-1 flex flex-col justify-center">
        <div className="flex items-center gap-3 mb-6 justify-between">
          <div className="flex items-center gap-3">
            <Bus className="size-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold">Student Dashboard</h1>
              <p className="text-gray-600">Welcome, {user?.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={onLogout} className="w-full sm:w-auto">
            <span className="mr-2">Logout</span>
          </Button>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/90 p-6 rounded-lg shadow col-span-2 border border-blue-100">
            <h3 className="text-xl font-semibold mb-3 text-blue-700">Instructions to Apply</h3>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Review your details for accuracy.</li>
              <li>Click the <span className="font-semibold">Apply for Pass</span> button below.</li>
              <li>Fill out the bus pass application form.</li>
              <li>Submit and follow payment/approval steps.</li>
              <li>Track your application status in the dashboard.</li>
            </ul>
          </div>
          <div className="bg-white/90 p-6 rounded-lg shadow flex flex-col gap-4 border border-blue-100">
            <div>
              <h4 className="text-lg font-semibold mb-2">Your Details</h4>
              <p className="text-gray-700"><strong>Name:</strong> {user?.name}</p>
              <p className="text-gray-700"><strong>Mobile:</strong> {user?.mobile || 'N/A'}</p>
            </div>
            {application && application.status === 'pass_ready' && (
              <div className="bg-green-50 border border-green-300 rounded-lg p-4 mt-2">
                <h5 className="text-green-700 font-semibold mb-1">Active Pass</h5>
                <p className="text-gray-700"><strong>Type:</strong> {application.passType}</p>
                <p className="text-gray-700"><strong>Valid Until:</strong> {application.validUntil ? new Date(application.validUntil).toLocaleDateString() : 'N/A'}</p>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-center mt-2 mb-8">
          <Button className="px-8 py-3 text-lg bg-blue-700 text-white rounded-lg shadow hover:bg-blue-800 transition-all duration-200" onClick={onApplyClick}>
            Apply for Pass
          </Button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Bus className="size-16 text-blue-300 animate-bounce" />
            <h2 className="text-2xl font-bold text-blue-700">Your journey starts here!</h2>
            <p className="text-blue-600 text-lg text-center max-w-xl">Apply for your bus pass and enjoy seamless travel to your college. Stay updated with your pass status and never miss a renewal!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
