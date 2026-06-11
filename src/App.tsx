import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Login from './components/auth/Login';
import OTPLogin from './components/auth/OTPLogin';
import RegisterPage from './components/RegisterPage';
import VerifyRegistration from './components/auth/VerifyRegistration';
import ForgotPassword from './components/ForgotPassword';
import OfficerSignupModal from './components/auth/OfficerSignupModal';
import CollegeRegistrationForm from './components/auth/CollegeRegistrationForm';
import DepotRegistrationForm from './components/auth/DepotRegistrationForm';
import StudentDashboard from './components/dashboards/StudentDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import PrincipalDashboard from './components/dashboards/PrincipalDashboard';
import DepotDashboard from './components/dashboards/DepotDashboard';
import MasterCollegeAdminDashboard from './components/dashboards/MasterCollegeAdminDashboard';
import MasterDepotAdminDashboard from './components/dashboards/MasterDepotAdminDashboard';
import { authAPI, utils } from './utils/api';

type Page = 'landing' | 'login' | 'otp-login' | 'register' | 'verify-registration' | 'forgot-password' | 'dashboard' | 'college-registration' | 'depot-registration';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [user, setUser] = useState<any>(null);
  const [verificationData, setVerificationData] = useState<{ userId: string; email: string } | null>(null);
  const [showOfficerModal, setShowOfficerModal] = useState(false);

  useEffect(() => {
    // Check if user is logged in by verifying token
    const checkAuth = async () => {
      if (utils.isAuthenticated()) {
        try {
          const userFromToken = utils.getCurrentUser();
          if (userFromToken) {
            setUser(userFromToken);
            setCurrentPage('dashboard');
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          utils.clearAuthData();
        }
      }
    };
    
    checkAuth();
  }, []);

  const handleLogin = (userData: any) => {
    // If userData is a full API response, extract the user object
    const user = userData && userData.user ? userData.user : userData;
    setUser(user);
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setCurrentPage('landing');
    }
  };

  const renderDashboard = () => {
    console.log('[App] Rendering dashboard for user:', user);
    switch (user?.role) {
      case 'student':
        return <StudentDashboard user={user} onLogout={handleLogout} />;
      case 'admin':
        return <AdminDashboard user={user} onLogout={handleLogout} />;
      case 'principal':
        return <PrincipalDashboard user={user} onLogout={handleLogout} />;
      case 'depot':
        return <DepotDashboard user={user} onLogout={handleLogout} />;
      case 'master-college':
        return <MasterCollegeAdminDashboard user={user} onLogout={handleLogout} />;
      case 'master-depot':
        return <MasterDepotAdminDashboard user={user} onLogout={handleLogout} />;
      default:
        console.error('[App] Invalid role detected:', user?.role, user);
        return <div>Invalid role</div>;
    }
  };

  return (
    <div className={`min-h-screen ${currentPage === 'landing' ? '' : 'bg-background text-foreground'}`}>
      {currentPage === 'landing' && (
        <>
          <LandingPage 
            onLoginClick={() => setCurrentPage('login')}
            onRegisterClick={() => setCurrentPage('register')}
            onOfficerSignupClick={() => setShowOfficerModal(true)}
          />
          <OfficerSignupModal
            isOpen={showOfficerModal}
            onClose={() => setShowOfficerModal(false)}
            onCollegeClick={() => setCurrentPage('college-registration')}
            onDepotClick={() => setCurrentPage('depot-registration')}
          />
        </>
      )}
      
      {currentPage === 'login' && (
        <Login 
          onLogin={handleLogin}
          onBackToHome={() => setCurrentPage('landing')}
          onRegisterClick={() => setCurrentPage('register')}
          onForgotPasswordClick={() => setCurrentPage('forgot-password')}
          onRequiresVerification={(userId, email) => {
            setVerificationData({ userId, email });
            setCurrentPage('verify-registration');
          }}
        />
      )}

      {currentPage === 'otp-login' && (
        <OTPLogin 
          onSuccess={handleLogin}
          onBackToLogin={() => setCurrentPage('login')}
        />
      )}
      
      {currentPage === 'forgot-password' && (
        <ForgotPassword 
          onBackToLogin={() => setCurrentPage('login')}
        />
      )}
      
      {currentPage === 'register' && (
        <RegisterPage 
          onRegister={handleLogin}
          onBackToHome={() => setCurrentPage('landing')}
          onLoginClick={() => setCurrentPage('login')}
          onRequiresVerification={(userId, email) => {
            setVerificationData({ userId, email });
            setCurrentPage('verify-registration');
          }}
        />
      )}
      
      {currentPage === 'verify-registration' && verificationData && (
        <VerifyRegistration
          userId={verificationData.userId}
          email={verificationData.email}
          onVerified={() => setCurrentPage('login')}
          onBackToLogin={() => setCurrentPage('login')}
        />
      )}

      {currentPage === 'college-registration' && (
        <CollegeRegistrationForm
          onBack={() => setCurrentPage('landing')}
        />
      )}

      {currentPage === 'depot-registration' && (
        <DepotRegistrationForm
          onBack={() => setCurrentPage('landing')}
        />
      )}
      
      {currentPage === 'dashboard' && user && renderDashboard()}
    </div>
  );
}