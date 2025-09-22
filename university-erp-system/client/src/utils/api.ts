import axios, { AxiosInstance, AxiosResponse } from 'axios';
import Cookies from 'js-cookie';
import { 
  User, 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  ApiResponse,
  DashboardData,
  AttendanceRecord,
  ClassSchedule
} from '../types';

// Create axios instance with base configuration
const api: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized, remove token and redirect to login
      Cookies.remove('token');
      window.location.href = '/login';
    } else if (error.response?.status >= 500) {
      // Server error
      console.error('Server error:', error.response?.data?.message || error.message);
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response = await api.get('/auth/logout');
    return response.data;
  },

  getMe: async (): Promise<{ success: boolean; user: User }> => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse> => {
    const response = await api.put('/auth/changepassword', data);
    return response.data;
  },

  checkAuth: async (): Promise<ApiResponse> => {
    const response = await api.get('/auth/check');
    return response.data;
  },
};

// Dashboard API
export const dashboardApi = {
  getStudentDashboard: async (): Promise<ApiResponse<DashboardData>> => {
    const response = await api.get('/dashboard/student');
    return response.data;
  },

  getFacultyDashboard: async (): Promise<ApiResponse<DashboardData>> => {
    const response = await api.get('/dashboard/faculty');
    return response.data;
  },

  getAdminDashboard: async (): Promise<ApiResponse<DashboardData>> => {
    const response = await api.get('/dashboard/admin');
    return response.data;
  },
};

// Attendance API
export const attendanceApi = {
  getStudentAttendance: async (): Promise<ApiResponse<AttendanceRecord[]>> => {
    const response = await api.get('/attendance/student');
    return response.data;
  },

  markAttendance: async (data: {
    sessionCode: string;
    biometricData: string;
  }): Promise<ApiResponse> => {
    const response = await api.post('/attendance/mark', data);
    return response.data;
  },

  startSession: async (data: { scheduleId: number }): Promise<ApiResponse> => {
    const response = await api.post('/attendance/start-session', data);
    return response.data;
  },
};

// Schedule API
export const scheduleApi = {
  getStudentSchedule: async (): Promise<ApiResponse<ClassSchedule[]>> => {
    const response = await api.get('/schedule/student');
    return response.data;
  },

  getFacultySchedule: async (): Promise<ApiResponse<ClassSchedule[]>> => {
    const response = await api.get('/schedule/faculty');
    return response.data;
  },
};

// Online Classes API
export const onlineClassApi = {
  getClasses: async (): Promise<ApiResponse> => {
    const response = await api.get('/online-classes');
    return response.data;
  },
};

// Exams API
export const examApi = {
  getExams: async (): Promise<ApiResponse> => {
    const response = await api.get('/exams');
    return response.data;
  },
};

// Fees API
export const feeApi = {
  getFees: async (): Promise<ApiResponse> => {
    const response = await api.get('/fees');
    return response.data;
  },
};

// Library API
export const libraryApi = {
  getBooks: async (): Promise<ApiResponse> => {
    const response = await api.get('/library');
    return response.data;
  },
};

// Hostel API
export const hostelApi = {
  getRooms: async (): Promise<ApiResponse> => {
    const response = await api.get('/hostel');
    return response.data;
  },
};

// AI Assistant API
export const aiApi = {
  chat: async (message: string): Promise<ApiResponse> => {
    const response = await api.post('/ai-assistant/chat', { message });
    return response.data;
  },
};

// Utility functions
export const handleApiError = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  } else if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const downloadFile = async (url: string, filename: string): Promise<void> => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    console.error('File download error:', error);
    throw error;
  }
};

export default api;