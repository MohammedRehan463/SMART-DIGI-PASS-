import { X, Building2, Bus } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';

interface OfficerSignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCollegeClick: () => void;
  onDepotClick: () => void;
}

export default function OfficerSignupModal({ 
  isOpen, 
  onClose, 
  onCollegeClick, 
  onDepotClick 
}: OfficerSignupModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl" aria-describedby="officer-signup-description">
        <div className="relative p-6">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100 transition-opacity"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>

          {/* Title */}
          <div className="mb-8">
            <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">Officer Registration</DialogTitle>
            <DialogDescription id="officer-signup-description" className="text-gray-600">Choose your registration type to get started</DialogDescription>
          </div>

          {/* Options */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* College Registration */}
            <button
              onClick={() => {
                onClose();
                onCollegeClick();
              }}
              className="group relative bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-2 border-blue-200 hover:border-blue-400 rounded-xl p-8 transition-all duration-300 text-left shadow-sm hover:shadow-lg"
            >
              <div className="flex flex-col items-center text-center">
                <div className="bg-blue-600 rounded-full p-4 mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold text-blue-900 mb-2">College Registration</h3>
                <p className="text-sm text-blue-700 mb-4">
                  Register your educational institution
                </p>
                <div className="space-y-2 text-xs text-blue-600">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                    <span>For College Admins & Principals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                    <span>Submit college documents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                    <span>Get verified in 24 hours</span>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-b-xl transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </button>

            {/* Depot Registration */}
            <button
              onClick={() => {
                onClose();
                onDepotClick();
              }}
              className="group relative bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 border-2 border-green-200 hover:border-green-400 rounded-xl p-8 transition-all duration-300 text-left shadow-sm hover:shadow-lg"
            >
              <div className="flex flex-col items-center text-center">
                <div className="bg-green-600 rounded-full p-4 mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Bus className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold text-green-900 mb-2">Depot Registration</h3>
                <p className="text-sm text-green-700 mb-4">
                  Register your transport depot
                </p>
                <div className="space-y-2 text-xs text-green-600">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div>
                    <span>For Bus Depot Officers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div>
                    <span>Submit depot documents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div>
                    <span>Get verified in 24 hours</span>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-600 rounded-b-xl transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </button>
          </div>

          {/* Info Note */}
          <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>📋 Note:</strong> After submitting your registration, our verification team will review your documents. 
              You'll receive login credentials via email within 24 hours once approved.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
