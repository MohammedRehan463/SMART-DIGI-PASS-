// API Integration for Smart Pass System
// This file replaces localStorage with real backend API calls

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}

interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  collegeCode?: string;
  collegeVerified?: boolean;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  name: string;
  email: string;
  mobile: string;
  collegeCode: string;
  password: string;
  role: string;
  securityQuestion: string;
  securityAnswer: string;
}

const API_URL = 'http://localhost:5000/api';

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Helper function for API calls
const apiCall = async <T = any>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> => {
  const token = getAuthToken();
  
  const config = {
    method: 'GET',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    // Return data even if response not ok, to handle special cases like requiresVerification
    return data;
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
};

// Helper function for form data (file uploads)
const apiCallFormData = async <T = any>(endpoint: string, formData: FormData, options: RequestInit = {}): Promise<ApiResponse<T>> => {
  const token = getAuthToken();
  
  const config = {
    method: 'POST',
    ...options,
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    body: formData,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  // Register new user
  register: async (userData: RegisterData): Promise<ApiResponse<{ user: User; token: string }>> => {
    const result = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Only store token for students (admin/principal/depot need verification first)
    if (result.success && result.token && !result.requiresVerification) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
    }
    
    return result;
  },

  // Login user
  login: async (credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> => {
    const result = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (result.success && result.token) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
    }
    
    return result;
  },

  // Logout user
  logout: async (): Promise<void> => {
    try {
      await apiCall('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      // Continue with logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  // Get current user profile
  getProfile: async (): Promise<ApiResponse<{ user: User }>> => {
    return await apiCall('/auth/me');
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const result = await apiCall('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
    
    if (result.success && result.user) {
      localStorage.setItem('user', JSON.stringify(result.user));
    }
    
    return result;
  },

  // Change password
  changePassword: async (passwordData) => {
    return await apiCall('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  },
};

// Student API
export const studentAPI = {
  // Submit new application
  submitApplication: async (applicationData, documents) => {
    const formData = new FormData();
    
    // Add application data
    Object.keys(applicationData).forEach(key => {
      formData.append(key, applicationData[key]);
    });
    
    // Add documents
    if (documents.photo) {
      formData.append('photo', documents.photo);
    }
    if (documents.idProof) {
      formData.append('idProof', documents.idProof);
    }
    if (documents.addressProof) {
      formData.append('addressProof', documents.addressProof);
    }
    
    return await apiCallFormData('/student/apply', formData);
  },

  // Get student's application
  getApplication: async () => {
    return await apiCall('/student/application');
  },

  // Get application status
  getStatus: async () => {
    return await apiCall('/student/status');
  },

  // Make payment
  makePayment: async (paymentData) => {
    return await apiCall('/student/payment', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  },

  // Verify payment
  verifyPayment: async (paymentVerificationData) => {
    return await apiCall('/student/verify-payment', {
      method: 'POST',
      body: JSON.stringify(paymentVerificationData),
    });
  },

  // Download pass
  downloadPass: async () => {
    const token = getAuthToken();
    
    const response = await fetch(`${API_URL}/student/download-pass`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to download pass');
    }

    return response; // Return response for blob handling
  },
};

// Admin API
export const adminAPI = {
  // Get all applications
  getAllApplications: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return await apiCall(`/admin/applications${queryParams ? `?${queryParams}` : ''}`);
  },

  // Get single application details
  getApplication: async (applicationId) => {
    return await apiCall(`/admin/applications/${applicationId}`);
  },

  // Approve application
  approveApplication: async (applicationId, approvalData) => {
    return await apiCall(`/admin/applications/${applicationId}/approve`, {
      method: 'POST',
      body: JSON.stringify(approvalData),
    });
  },

  // Reject application
  rejectApplication: async (applicationId, rejectionData) => {
    return await apiCall(`/admin/applications/${applicationId}/reject`, {
      method: 'POST',
      body: JSON.stringify(rejectionData),
    });
  },

  // Upload stamp image
  uploadStamp: async (stampFile) => {
    const formData = new FormData();
    formData.append('stamp', stampFile);
    
    return await apiCallFormData('/admin/upload-stamp', formData);
  },

  // Get admin statistics
  getStats: async () => {
    return await apiCall('/admin/stats');
  },
};

// Principal API
export const principalAPI = {
  // Get applications pending principal approval
  getPendingApplications: async () => {
    return await apiCall('/principal/applications');
  },

  // Sign application
  signApplication: async (applicationId, signatureData) => {
    return await apiCall(`/principal/applications/${applicationId}/sign`, {
      method: 'POST',
      body: JSON.stringify(signatureData),
    });
  },

  // Get application details
  getApplication: async (applicationId) => {
    return await apiCall(`/principal/applications/${applicationId}`);
  },
};

// Depot API
export const depotAPI = {
  // Get applications ready for pass generation
  getApplications: async () => {
    return await apiCall('/depot/applications');
  },

  // Request payment from student
  requestPayment: async (applicationId, paymentDetails) => {
    return await apiCall(`/depot/applications/${applicationId}/request-payment`, {
      method: 'POST',
      body: JSON.stringify(paymentDetails),
    });
  },

  // Generate bus pass
  generatePass: async (applicationId) => {
    return await apiCall(`/depot/applications/${applicationId}/generate-pass`, {
      method: 'POST',
    });
  },

  // Get application details
  getApplication: async (applicationId) => {
    return await apiCall(`/depot/applications/${applicationId}`);
  },
};

// File API helpers
export const fileAPI = {
  // Upload file
  uploadFile: async (file, type = 'document') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    
    return await apiCallFormData('/upload', formData);
  },

  // Get file URL
  getFileUrl: (filename) => {
    return `${API_URL}/uploads/${filename}`;
  },
};

// Utility functions
export const utils = {
  // Check if user is authenticated
  isAuthenticated: () => {
    return !!getAuthToken();
  },

  // Get current user from localStorage
  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Get user role
  getUserRole: (): string | null => {
    const user = utils.getCurrentUser();
    return user?.role || null;
  },

  // Clear all auth data
  clearAuthData: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Format error message
  formatError: (error: any): string => {
    if (typeof error === 'string') return error;
    if (error.message) return error.message;
    return 'An unexpected error occurred';
  },
};

// Export default API object
export default {
  auth: authAPI,
  student: studentAPI,
  admin: adminAPI,
  principal: principalAPI,
  depot: depotAPI,
  file: fileAPI,
  utils,
};