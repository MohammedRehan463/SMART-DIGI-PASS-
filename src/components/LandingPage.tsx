import { Bus, Shield, Clock, CheckCircle, Users, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from './ui/button';

interface LandingPageProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onOfficerSignupClick?: () => void;
}

export default function LandingPage({ onLoginClick, onRegisterClick, onOfficerSignupClick }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Bus className="size-8 text-blue-600" />
              <span className="text-gray-900 font-semibold text-lg">Smart Pass</span>
            </div>
            <div className="hidden md:flex gap-8">
              <a href="#home" className="text-gray-700 hover:text-blue-600 transition-colors">Home</a>
              <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors">About</a>
              <a href="#why-us" className="text-gray-700 hover:text-blue-600 transition-colors">Why Choose Us</a>
              <a href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors">Contact</a>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={onLoginClick}
                className="px-5 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                Login
              </button>
              <button 
                onClick={onRegisterClick}
                className="px-5 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-all duration-200 font-medium"
              >
                Register
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="text-white py-28 bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Text */}
            <div>
              <h1 className="text-white text-5xl font-bold mb-6 leading-tight">
                Smart Pass System
              </h1>
              <p className="text-white text-xl mb-8 leading-relaxed">
                Multi-Level Bus Pass Verification & Approval System for Educational Institutions
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={onRegisterClick}
                  className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-gray-50 transition-all duration-200 font-semibold text-lg shadow-lg"
                >
                  Apply for Pass
                </button>
                <button
                  onClick={onOfficerSignupClick}
                  className="px-8 py-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all duration-200 font-semibold text-lg shadow-lg"
                >
                  Officer Signup
                </button>
              </div>
            </div>

            {/* Right Box Icons */}
            <div className="hidden md:block">
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-white/20">
                <div className="grid grid-cols-2 gap-10">
                  <div className="text-center">
                    <div className="text-5xl mb-3">🎓</div>
                    <div className="text-sm text-white font-normal">
                      Student Application
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="mb-3">
                      <div className="bg-green-500 rounded-xl p-3 inline-block">
                        <CheckCircle className="size-8 text-white" />
                      </div>
                    </div>
                    <div className="text-sm text-white font-normal">
                      Admin Verification
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-5xl mb-3">✍️</div>
                    <div className="text-sm text-white font-normal">
                      Principal Signature
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-5xl mb-3">🎫</div>
                    <div className="text-sm text-white font-normal">
                      Pass Generation
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-gray-900 mb-4">About Smart Pass</h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              Smart Pass is a comprehensive digital solution for managing student bus pass applications, 
              verification, approval, and distribution through a secure multi-level authentication system.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="bg-blue-100 rounded-full p-4 inline-block mb-4">
                <Shield className="size-8 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Secure & Verified</h3>
              <p className="text-gray-600">
                Multi-level verification ensures every pass is authenticated by Admin, Principal, and Depot officers.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-blue-100 rounded-full p-4 inline-block mb-4">
                <Clock className="size-8 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Fast Processing</h3>
              <p className="text-gray-600">
                Digital workflow reduces processing time from weeks to days with real-time status tracking.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-blue-100 rounded-full p-4 inline-block mb-4">
                <CheckCircle className="size-8 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Easy to Use</h3>
              <p className="text-gray-600">
                Simple interface for students to apply, track status, make payment, and download their pass.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-gray-900 mb-4">Why Choose Smart Pass?</h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              Modern technology meets traditional verification standards
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-blue-600 mb-4">
                <Users className="size-10" />
              </div>
              <h3 className="text-gray-900 mb-2">Role-Based Access</h3>
              <p className="text-gray-600 text-sm">
                Separate dashboards for Students, Admin, Principal, and Depot officers with specific permissions.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-blue-600 mb-4">
                <Shield className="size-10" />
              </div>
              <h3 className="text-gray-900 mb-2">Document Verification</h3>
              <p className="text-gray-600 text-sm">
                Upload and verify student photos, ID proofs, and bonafide certificates digitally.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-blue-600 mb-4">
                <CheckCircle className="size-10" />
              </div>
              <h3 className="text-gray-900 mb-2">Digital Signatures</h3>
              <p className="text-gray-600 text-sm">
                Principal can digitally sign applications using canvas-based signature pad.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-blue-600 mb-4">
                <Bus className="size-10" />
              </div>
              <h3 className="text-gray-900 mb-2">QR Code Passes</h3>
              <p className="text-gray-600 text-sm">
                Final passes include QR codes for quick verification and fraud prevention.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              Have questions? Get in touch with our support team
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 inline-block mb-4">
                <Phone className="size-6 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Phone</h3>
              <p className="text-gray-600">+91 1234567890</p>
              <p className="text-gray-600">Mon-Fri 9am-6pm</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 inline-block mb-4">
                <Mail className="size-6 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Email</h3>
              <p className="text-gray-600">support@smartpass.com</p>
              <p className="text-gray-600">24/7 Support</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 inline-block mb-4">
                <MapPin className="size-6 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Address</h3>
              <p className="text-gray-600">Transport Office</p>
              <p className="text-gray-600">City, State 123456</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Bus className="size-6" />
                <span>Smart Pass</span>
              </div>
              <p className="text-gray-400 text-sm">
                Streamlining bus pass applications for educational institutions.
              </p>
            </div>
            <div>
              <h4 className="text-white mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#home" className="hover:text-white">Home</a></li>
                <li><a href="#about" className="hover:text-white">About</a></li>
                <li><a href="#why-us" className="hover:text-white">Why Choose Us</a></li>
                <li><a href="#contact" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white mb-4">For Students</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white" onClick={onRegisterClick}>Apply for Pass</a></li>
                <li><a href="#" className="hover:text-white" onClick={onLoginClick}>Track Application</a></li>
                <li><a href="#" className="hover:text-white">FAQs</a></li>
                <li><a href="#" className="hover:text-white">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white mb-4">For Officers</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white" onClick={onLoginClick}>Admin Login</a></li>
                <li><a href="#" className="hover:text-white" onClick={onLoginClick}>Principal Login</a></li>
                <li><a href="#" className="hover:text-white" onClick={onLoginClick}>Depot Login</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white mb-4">For Master Admins</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white" onClick={onLoginClick}>College Master Login</a></li>
                <li><a href="#" className="hover:text-white" onClick={onLoginClick}>Depot Master Login</a></li>
                <li><a href="#" className="hover:text-white" onClick={onOfficerSignupClick}>Officer Registration</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Smart Pass System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
